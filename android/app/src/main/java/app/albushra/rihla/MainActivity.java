package app.albushra.rihla;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * «لعبة الرحلة»: one full-screen WebView that plays the game from its own site, https://journey.albushra.app.
 * It does not depend on any browser being installed. The site keeps itself on the device (service worker),
 * so after the first visit the game also opens offline; every update to the site reaches the app at once.
 */
public class MainActivity extends Activity {
  static final String HOST = "journey.albushra.app";
  static final String START = "https://" + HOST + "/?src=app";
  private WebView web;

  @SuppressLint("SetJavaScriptEnabled")
  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    Window w = getWindow();
    w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) w.getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;

    web = new WebView(this);
    web.setBackgroundColor(Color.parseColor("#0D4B4A"));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);           // progress, players and settings are kept in localStorage
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setLoadWithOverviewMode(true);
    s.setUseWideViewPort(true);
    s.setSupportZoom(false);
    s.setBuiltInZoomControls(false);
    s.setTextZoom(100);                     // the phone's font size must not break the game's layout
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    s.setCacheMode(isOnline() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
    s.setUserAgentString(s.getUserAgentString() + " RihlaApp/1");

    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      // stay inside the game's own site; anything else opens in the phone's browser
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
        Uri u = req.getUrl();
        if (HOST.equals(u.getHost()) || u.getHost() != null && u.getHost().endsWith("fonts.googleapis.com")) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
        if (req.isForMainFrame()) showOffline();
      }
    });
    setContentView(web);
    if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
    immersive();
    if (state != null) web.restoreState(state); else web.loadUrl(START);
  }

  // first launch without internet: a friendly page with a retry button
  private void showOffline() {
    String html = "<!DOCTYPE html><html lang='ar' dir='rtl'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>"
      + "<style>body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#0D4B4A;color:#FFF8E8;font-family:sans-serif;text-align:center;padding:24px;box-sizing:border-box}"
      + "b{font-size:26px;color:#F2C46D}p{font-size:18px;line-height:1.7;margin:0}a{background:#E9A23B;color:#2a1a08;text-decoration:none;font-size:20px;font-weight:bold;padding:14px 30px;border-radius:30px}</style></head>"
      + "<body><b>لعبة الرحلة</b><p>تحتاج اللعبة إلى الإنترنت عند تشغيلها أول مرة.<br>تأكّد من الاتصال ثم اضغط «حاول مجددًا».</p><a href='" + START + "'>حاول مجددًا</a></body></html>";
    web.loadDataWithBaseURL("https://" + HOST + "/offline", html, "text/html", "utf-8", null);
  }

  private boolean isOnline() {
    try { ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE); NetworkInfo n = cm.getActiveNetworkInfo(); return n != null && n.isConnected(); }
    catch (Exception e) { return true; }
  }

  // full screen: hide the status and navigation bars; a swipe from the edge shows them for a moment
  @SuppressWarnings("deprecation")
  private void immersive() {
    Window w = getWindow();
    if (Build.VERSION.SDK_INT >= 30) {
      w.setDecorFitsSystemWindows(false);
      WindowInsetsController c = w.getInsetsController();
      if (c != null) { c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
    } else {
      w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }
  }
  @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) immersive(); }
  @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }
  // back: return to the previous page of the site if there is one, otherwise leave the game
  private void back() { if (web.canGoBack()) web.goBack(); else finish(); }
  @SuppressLint("GestureBackNavigation") // Android 12 and older; 13+ uses the callback registered in onCreate
  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() { back(); }
}
