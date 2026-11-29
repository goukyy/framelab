/*
 * FrameLab 取景台 — 安卓原生壳
 *
 * 只使用 Android framework API，不依赖 AndroidX / Gradle / 任何第三方库。
 * 网页资源整包放在 assets/www，由 shouldInterceptRequest 映射到一个 HTTPS
 * 安全源，这样 getUserMedia 在 WebView 里也能用。应用不申请 INTERNET 权限。
 *
 * SPDX-License-Identifier: MIT
 */
package cn.framelab.viewfinder;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {

    private static final String TAG = "FrameLab";
    /** AndroidX WebViewAssetLoader 约定的安全源；这里自己实现拦截，不引入 AndroidX。 */
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ORIGIN = "https://" + HOST;
    private static final String START_URL = ORIGIN + "/index.html";
    private static final int REQ_PERMISSION = 1001;
    private static final int REQ_FILE = 1002;
    private static final int CHUNK = 262144; // base64 字符数，必须是 4 的倍数

    private WebView web;
    private GalleryWriter gallery;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest pendingCameraRequest;
    private boolean cameraDenied;
    private long backAt;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        Window win = getWindow();
        win.setStatusBarColor(Color.rgb(0xf5, 0xf6, 0xf8));
        win.setNavigationBarColor(Color.WHITE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            int f = win.getDecorView().getSystemUiVisibility()
                    | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            }
            win.getDecorView().setSystemUiVisibility(f);
        }

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0xf5, 0xf6, 0xf8));
        web.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(web);

        gallery = new GalleryWriter();
        configureWebView();
        // 注入必须发生在 loadUrl 之前，页面脚本才能看到 window.FrameLabNative
        web.addJavascriptInterface(new NativeBridge(), "FrameLabNative");
        web.loadUrl(START_URL);
        ensurePermissions();
    }

    private void configureWebView() {
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE); // 资源随 APK 升级，不吃旧缓存
        s.setDefaultTextEncodingName("UTF-8");
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        WebView.setWebContentsDebuggingEnabled(false); // 调试时改成 true 后重新构建
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            s.setSafeBrowsingEnabled(false);
        }

        web.setWebViewClient(new AssetClient());
        web.setWebChromeClient(new ChromeClient());
        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition,
                                        String mimetype, long contentLength) {
                // 正常路径走 JS 桥直写相册；这里只兜底处理 data: / blob: 下载
                if (url == null) return;
                if (url.startsWith("data:")) {
                    gallery.savePhoto(url, "FrameLab_" + System.currentTimeMillis() + ".jpg");
                } else if (url.startsWith("blob:")) {
                    final String js = "(function(){return fetch(" + JSONObject.quote(url) + ")"
                            + ".then(function(r){return r.blob()})"
                            + ".then(function(b){return new Promise(function(res){"
                            + "var f=new FileReader();f.onloadend=function(){res(f.result)};"
                            + "f.readAsDataURL(b)})})"
                            + ".then(function(d){return window.FrameLabNative.savePhoto("
                            + "d,'FrameLab_" + System.currentTimeMillis() + ".jpg')})})()";
                    web.evaluateJavascript(js, null);
                }
            }
        });
    }

    /* ---------------- assets → HTTPS 安全源 ---------------- */

    private static String mime(String path) {
        String p = path.toLowerCase(Locale.US);
        if (p.endsWith(".html") || p.endsWith(".htm")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".webp")) return "image/webp";
        return "application/octet-stream";
    }

    private static Map<String, String> headers() {
        Map<String, String> h = new HashMap<String, String>();
        h.put("Cache-Control", "no-store");
        h.put("Access-Control-Allow-Origin", "*");
        return h;
    }

    private static WebResourceResponse empty(int code, String reason) {
        return new WebResourceResponse("text/plain", "UTF-8", code, reason,
                headers(), new ByteArrayInputStream(new byte[0]));
    }

    private WebResourceResponse serve(Uri uri) {
        if (uri == null || !HOST.equalsIgnoreCase(uri.getHost())
                || !"https".equalsIgnoreCase(uri.getScheme())) {
            // 应用没有网络权限：外域请求一律本地拦断，不产生任何外部连接
            return empty(403, "Blocked");
        }
        String path = uri.getPath();
        if (path == null || path.length() == 0 || path.equals("/")) path = "/index.html";
        if (path.indexOf("..") >= 0 || path.indexOf('\\') >= 0) return empty(404, "Not found");
        try {
            InputStream in = getAssets().open("www" + path);
            String type = mime(path);
            String enc = type.startsWith("text/") || type.indexOf("javascript") >= 0
                    || type.indexOf("json") >= 0 || type.indexOf("xml") >= 0 ? "UTF-8" : null;
            return new WebResourceResponse(type, enc, 200, "OK", headers(), in);
        } catch (IOException e) {
            return empty(404, "Not found");
        }
    }

    private boolean external(Uri uri) {
        if (uri == null) return true;
        if (HOST.equalsIgnoreCase(uri.getHost()) && "https".equalsIgnoreCase(uri.getScheme())) {
            return false; // 内部资源，交给 serve()
        }
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, uri);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception ignored) {
        }
        return true;
    }

    private class AssetClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
            return serve(req.getUrl());
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, String url) {
            return serve(Uri.parse(url));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
            return external(req.getUrl());
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, String url) {
            return external(Uri.parse(url));
        }

        @Override
        public void onPageFinished(WebView v, String url) {
            // 页面就绪后同步一次权限状态，让 JS 能显示三语的「去开启权限」提示
            firePermission(cameraGranted());
        }
    }

    /* ---------------- 摄像头权限与文件选择 ---------------- */

    private boolean cameraGranted() {
        return checkSelfPermission(Manifest.permission.CAMERA)
                == PackageManager.PERMISSION_GRANTED;
    }

    private void ensurePermissions() {
        List<String> need = new ArrayList<String>();
        if (!cameraGranted()) need.add(Manifest.permission.CAMERA);
        if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.P
                && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
            need.add(Manifest.permission.WRITE_EXTERNAL_STORAGE);
        }
        if (!need.isEmpty()) {
            requestPermissions(need.toArray(new String[need.size()]), REQ_PERMISSION);
        }
    }

    private void firePermission(final boolean granted) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (web == null) return;
                web.evaluateJavascript("document.dispatchEvent(new CustomEvent("
                        + "'framelab:nativepermission',{detail:{camera:" + granted + "}}))", null);
            }
        });
    }

    private void handlePermission(PermissionRequest request) {
        String[] resources = request.getResources();
        boolean wantsVideo = false;
        for (String r : resources) {
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) wantsVideo = true;
        }
        // 应用只取视频；麦克风、地理位置等请求一律拒绝
        if (!wantsVideo) {
            request.deny();
            return;
        }
        if (cameraGranted()) {
            request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
        } else if (cameraDenied) {
            request.deny();
            firePermission(false);
        } else {
            pendingCameraRequest = request;
            requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_PERMISSION);
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        if (code != REQ_PERMISSION) return;
        boolean granted = false;
        for (int i = 0; i < permissions.length; i++) {
            if (Manifest.permission.CAMERA.equals(permissions[i])) {
                granted = i < results.length && results[i] == PackageManager.PERMISSION_GRANTED;
            }
        }
        if (!granted) cameraDenied = true;
        if (pendingCameraRequest != null) {
            PermissionRequest r = pendingCameraRequest;
            pendingCameraRequest = null;
            if (granted) r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else r.deny();
        }
        firePermission(granted);
    }

    private class ChromeClient extends WebChromeClient {
        @Override
        public void onPermissionRequest(final PermissionRequest request) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    handlePermission(request);
                }
            });
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb,
                                         FileChooserParams params) {
            if (fileCallback != null) fileCallback.onReceiveValue(null);
            fileCallback = cb;
            try {
                Intent intent = params.createIntent();
                intent.setType("image/*");
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, false);
                startActivityForResult(Intent.createChooser(intent, getString(R.string.choose_image)),
                        REQ_FILE);
                return true;
            } catch (ActivityNotFoundException e) {
                fileCallback = null;
                return false;
            } catch (Exception e) {
                fileCallback = null;
                return false;
            }
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            if (fileCallback == null) return;
            Uri[] picked = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getDataString() != null) {
                    picked = new Uri[]{Uri.parse(data.getDataString())};
                } else if (data.getClipData() != null && data.getClipData().getItemCount() > 0) {
                    ClipData clip = data.getClipData();
                    picked = new Uri[clip.getItemCount()];
                    for (int i = 0; i < clip.getItemCount(); i++) {
                        picked[i] = clip.getItemAt(i).getUri();
                    }
                }
            }
            fileCallback.onReceiveValue(picked);
            fileCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    /* ---------------- 生命周期 ---------------- */

    @Override
    protected void onResume() {
        super.onResume();
        if (web == null) return;
        web.onResume();
        web.resumeTimers();
        // 安卓切后台常挂起摄像头而不重载页面；让 JS 主动重建流
        web.evaluateJavascript(
                "document.dispatchEvent(new Event('framelab:nativeresume'))", null);
        firePermission(cameraGranted());
    }

    @Override
    protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
            return;
        }
        long now = System.currentTimeMillis();
        if (now - backAt < 2000) {
            finish();
            return;
        }
        backAt = now;
        Toast.makeText(this, R.string.back_again, Toast.LENGTH_SHORT).show();
    }

    @Override
    protected void onDestroy() {
        if (pendingCameraRequest != null) {
            try {
                pendingCameraRequest.deny();
            } catch (Exception ignored) {
            }
            pendingCameraRequest = null;
        }
        if (fileCallback != null) {
            try {
                fileCallback.onReceiveValue(null);
            } catch (Exception ignored) {
            }
            fileCallback = null;
        }
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    /* ---------------- 成片写入系统相册 ----------------
     * JS 侧把 JPEG 的 base64 按 256 KB 分片送过来，边收边写 MediaStore，
     * 避免 4K 成片一次性跨 JS 桥占用十几 MB 内存。
     */

    private class GalleryWriter {
        private OutputStream out;
        private Uri uri;
        private File legacyFile;
        private boolean pending;

        private synchronized void close(boolean commit) {
            if (out != null) {
                try {
                    if (commit) out.flush();
                    out.close();
                } catch (IOException ignored) {
                }
                out = null;
            }
            if (pending && uri != null) {
                try {
                    if (commit) {
                        ContentValues done = new ContentValues();
                        done.put(MediaStore.Images.Media.IS_PENDING, 0);
                        getContentResolver().update(uri, done, null, null);
                    } else {
                        getContentResolver().delete(uri, null, null);
                    }
                } catch (Throwable ignored) {
                }
            }
            if (!commit && legacyFile != null) {
                try {
                    legacyFile.delete();
                } catch (Throwable ignored) {
                }
            }
            uri = null;
            legacyFile = null;
            pending = false;
        }

        private boolean safeName(String name) {
            return name != null && name.matches("[A-Za-z0-9._-]+\\.jpg");
        }

        synchronized boolean start(String name) {
            close(false);
            if (!safeName(name)) name = "FrameLab_" + System.currentTimeMillis() + ".jpg";
            try {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Images.Media.DISPLAY_NAME, name);
                cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                cv.put(MediaStore.Images.Media.DATE_ADDED, System.currentTimeMillis() / 1000);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    cv.put(MediaStore.Images.Media.RELATIVE_PATH,
                            Environment.DIRECTORY_PICTURES + "/FrameLab");
                    cv.put(MediaStore.Images.Media.IS_PENDING, 1);
                    uri = getContentResolver().insert(
                            MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                    if (uri == null) return false;
                    out = getContentResolver().openOutputStream(uri);
                    pending = true;
                } else {
                    File dir = new File(Environment.getExternalStoragePublicDirectory(
                            Environment.DIRECTORY_PICTURES), "FrameLab");
                    if (!dir.exists() && !dir.mkdirs()) return false;
                    legacyFile = new File(dir, name);
                    out = new FileOutputStream(legacyFile);
                }
                return out != null;
            } catch (Throwable t) {
                Log.e(TAG, "gallery start failed", t);
                close(false);
                return false;
            }
        }

        synchronized boolean chunk(String b64) {
            if (out == null || b64 == null) return false;
            try {
                out.write(Base64.decode(b64, Base64.DEFAULT));
                return true;
            } catch (Throwable t) {
                Log.e(TAG, "gallery chunk failed", t);
                close(false);
                return false;
            }
        }

        synchronized boolean end() {
            if (out == null) return false;
            File written = legacyFile;
            try {
                out.flush();
            } catch (Throwable t) {
                close(false);
                return false;
            }
            close(true);
            if (written != null) {
                // Android 9 及以下：插进媒体库并触发扫描，相册才会出现
                try {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.Images.Media.DATA, written.getAbsolutePath());
                    cv.put(MediaStore.Images.Media.DISPLAY_NAME, written.getName());
                    cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                    getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                    sendBroadcast(new Intent(Intent.ACTION_MEDIA_SCANNER_SCAN_FILE,
                            Uri.fromFile(written)));
                } catch (Throwable t) {
                    Log.w(TAG, "media scan failed", t);
                }
            }
            return true;
        }

        synchronized void abort() {
            close(false);
        }

        /** 单次写入：供 data: / blob: 下载兜底与调试调用。 */
        synchronized boolean savePhoto(String dataUrl, String name) {
            if (dataUrl == null) return false;
            int comma = dataUrl.indexOf(',');
            if (comma < 0) return false;
            String b64 = dataUrl.substring(comma + 1);
            if (b64.length() == 0) return false;
            if (!start(name)) return false;
            for (int i = 0; i < b64.length(); i += CHUNK) {
                if (!chunk(b64.substring(i, Math.min(b64.length(), i + CHUNK)))) return false;
            }
            return end();
        }
    }

    private class NativeBridge {
        @JavascriptInterface
        public boolean isNative() {
            return true;
        }

        @JavascriptInterface
        public String version() {
            return "0.6";
        }

        @JavascriptInterface
        public boolean saveStart(String name) {
            return gallery.start(name);
        }

        @JavascriptInterface
        public boolean saveChunk(String base64Chunk) {
            return gallery.chunk(base64Chunk);
        }

        @JavascriptInterface
        public boolean saveEnd() {
            return gallery.end();
        }

        @JavascriptInterface
        public void saveAbort() {
            gallery.abort();
        }

        @JavascriptInterface
        public boolean savePhoto(String dataUrl, String name) {
            return gallery.savePhoto(dataUrl, name);
        }
    }
}
