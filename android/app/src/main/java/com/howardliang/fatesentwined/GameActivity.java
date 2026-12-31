package com.howardliang.fatesentwined;

import android.app.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import android.net.Uri;
import java.io.*;
import java.util.*;

public final class GameActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView game;
    private BrowserLogin login;
    private final Map<String,String> paths = new HashMap<>();

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority());
    }

    private static String mime(String name) {
        String ext = MimeTypeMap.getFileExtensionFromUrl("a."+name.substring(name.lastIndexOf('.')+1));
        switch (ext) {
            case "js": case "mjs": return "text/javascript";
            case "svg": return "image/svg+xml";
            case "ttf": return "font/ttf";
            case "wav": return "audio/wav";
            case "m4a": return "audio/mp4";
            case "json": return "application/json";
            default:
                String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                return type == null ? "application/octet-stream" : type;
        }
    }

    private WebResourceResponse asset(Uri uri) {
        String key = uri.getPath().replaceFirst("^/", "").toLowerCase(Locale.ROOT);
        String file = paths.get(key);
        try {
            if (file != null) {
                String type = mime(key);
                return new WebResourceResponse(type, type.startsWith("text/") ? "UTF-8" : null,
                    200, "OK", Collections.singletonMap("Cache-Control","no-store"), getAssets().open(file));
            }
        } catch (IOException ignored) {}
        return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",
            Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        try (BufferedReader in = new BufferedReader(new InputStreamReader(getAssets().open("game-paths.txt"),"UTF-8"))) {
            for (String s; (s = in.readLine()) != null;) paths.put(s.toLowerCase(Locale.ROOT),s);
            getAssets().open("1.png").close();
        } catch (IOException missing) {
            new AlertDialog.Builder(this).setMessage("Game files are missing. Reinstall the complete game from Google Play.")
                .setCancelable(false).setPositiveButton("Close",(d,i)->finish()).show();
            return;
        }
        FrameLayout frame = new FrameLayout(this);
        game = new WebView(this);
        frame.addView(game);
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v,w)->{
                android.graphics.Insets i = w.getInsets(WindowInsets.Type.systemBars() |
                    WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
            frame.requestApplyInsets();
        }
        WebSettings s = game.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportZoom(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        game.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onJsPrompt(WebView view,String url,String message,String id,JsPromptResult result){
                if("fate-exit-game".equals(message)){
                    Uri source=Uri.parse(url);
                    if(!local(source)||!"/index.html".equals(source.getPath())){
                        result.cancel();
                        return true;
                    }
                    result.confirm("closing");
                    view.post(GameActivity.this::finishAndRemoveTask);
                    return true;
                }
                if(!"fate-google-login".equals(message))return super.onJsPrompt(view,url,message,id,result);
                if(!local(Uri.parse(url)) || !"/index.html".equals(Uri.parse(url).getPath()) ||
                    id==null || !id.matches("[a-f0-9-]{36}")){
                    result.cancel();return true;
                }
                if(login!=null)login.close();
                login=new BrowserLogin();
                result.confirm("started");
                login.start(GameActivity.this,payload->{
                    if(game==null||isDestroyed()||isFinishing()||game.getUrl()==null||!local(Uri.parse(game.getUrl())))return;
                    login=null;
                    game.evaluateJavascript("window.fateAndroidLoginResult?.('"+id+"',"+org.json.JSONObject.quote(payload)+")",null);
                });
                return true;
            }
        });
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request) {
                return request.isForMainFrame() && !local(request.getUrl());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                return local(u) ? asset(u) : null;
            }
        });
        game.postDelayed(() -> StandaloneUpdates.check(this), 3500);
        game.loadUrl("https://"+HOST+"/index.html?soloNoSw=1&androidLogin=1");
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused && game != null && Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        }
    }

    @Override protected void onPause() {
        if (game != null) game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if(login!=null && game!=null){
            BrowserLogin pending=login;
            game.postDelayed(()->{
                if(login==pending && hasWindowFocus()){
                    pending.close();
                    login=null;
                    game.evaluateJavascript("window.fateAndroidLoginCancel?.()",null);
                }
            },1500);
        }
        if (game != null) game.onResume();
    }
    @Override protected void onDestroy() {
        if(login!=null)login.close();
        if (game != null) {
            ((ViewGroup)game.getParent()).removeView(game);
            game.destroy();
        }
        super.onDestroy();
    }
}
