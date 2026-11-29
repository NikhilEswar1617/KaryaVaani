package in.karyavaani.app;

import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.PermissionRequest;
import android.webkit.JavascriptInterface;
import android.content.pm.PackageManager;
import android.content.Intent;
import android.net.Uri;
import android.accounts.AccountManager;
import android.accounts.Account;
import android.view.Window;
import android.view.WindowManager;
import android.speech.SpeechRecognizer;
import android.speech.RecognizerIntent;
import android.speech.RecognitionListener;
import android.speech.tts.TextToSpeech;
import java.util.ArrayList;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final int RC_CHOOSE_ACCOUNT = 1002;
    private static final int RC_RECORD_AUDIO = 101;
    private WebView mWebView;
    private String mPendingAuthUrl = null;
    private SpeechRecognizer mSpeechRecognizer = null;
    private TextToSpeech mTTS = null;
    private boolean mIsListening = false;

    public class AndroidBridge {
        @JavascriptInterface
        public void launchGoogleSignIn() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent intent = AccountManager.newChooseAccountIntent(
                            null,
                            null,
                            new String[]{"com.google"},
                            null,
                            null,
                            null,
                            null
                        );
                        startActivityForResult(intent, RC_CHOOSE_ACCOUNT);
                    } catch (Exception e) {
                        try {
                            mWebView.evaluateJavascript("if (typeof openGoogleAccountModal === 'function') { openGoogleAccountModal(); }", null);
                        } catch (Exception ex) {
                            // ignore
                        }
                    }
                }
            });
        }

        @JavascriptInterface
        public void startVoiceRecognition(final String langCode) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        startNativeSpeech(langCode);
                    } catch (Exception e) {
                        final String errMsg = e.getMessage() != null ? e.getMessage().replace("'", "\\'") : "Error starting mic";
                        mWebView.evaluateJavascript("if (typeof onNativeSpeechError === 'function') { onNativeSpeechError('" + errMsg + "'); }", null);
                    }
                }
            });
        }

        @JavascriptInterface
        public void stopVoiceRecognition() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (mSpeechRecognizer != null) {
                            mSpeechRecognizer.stopListening();
                        }
                    } catch (Exception e) {}
                }
            });
        }

        @JavascriptInterface
        public void openExternalBrowser(final String url) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent browserIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                        startActivity(browserIntent);
                    } catch (Exception e) {}
                }
            });
        }

        @JavascriptInterface
        public void speak(final String text, final String langCode) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (mTTS != null && text != null && !text.isEmpty()) {
                            Locale loc = new Locale("en", "IN");
                            if (langCode != null) {
                                String lc = langCode.toLowerCase();
                                if (lc.contains("hi") || lc.contains("hin")) loc = new Locale("hi", "IN");
                                else if (lc.contains("te") || lc.contains("tel")) loc = new Locale("te", "IN");
                                else if (lc.contains("ta") || lc.contains("tam")) loc = new Locale("ta", "IN");
                                else if (lc.contains("kn") || lc.contains("kan")) loc = new Locale("kn", "IN");
                                else if (lc.contains("ml") || lc.contains("mal")) loc = new Locale("ml", "IN");
                                else if (lc.contains("bn") || lc.contains("ben")) loc = new Locale("bn", "IN");
                                else if (lc.contains("mr") || lc.contains("mar")) loc = new Locale("mr", "IN");
                            }
                            int res = mTTS.setLanguage(loc);
                            if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                                mTTS.setLanguage(new Locale("en", "IN"));
                            }
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                                mTTS.speak(text, TextToSpeech.QUEUE_FLUSH, null, "kv_tts_" + System.currentTimeMillis());
                            } else {
                                mTTS.speak(text, TextToSpeech.QUEUE_FLUSH, null);
                            }
                        }
                    } catch (Exception e) {}
                }
            });
        }

        @JavascriptInterface
        public void stopSpeaking() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (mTTS != null) {
                            mTTS.stop();
                        }
                    } catch (Exception e) {}
                }
            });
        }
    }

    private void startNativeSpeech(String langCode) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, RC_RECORD_AUDIO);
                mWebView.evaluateJavascript("if (typeof onNativeSpeechError === 'function') { onNativeSpeechError('Microphone permission requested. Please tap again to speak.'); }", null);
                return;
            }
        }

        if (mSpeechRecognizer != null) {
            try { mSpeechRecognizer.destroy(); } catch (Exception e) {}
            mSpeechRecognizer = null;
        }

        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            mWebView.evaluateJavascript("if (typeof onNativeSpeechError === 'function') { onNativeSpeechError('Speech recognition not available on device'); }", null);
            return;
        }

        mSpeechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
        mSpeechRecognizer.setRecognitionListener(new RecognitionListener() {
            @Override
            public void onReadyForSpeech(Bundle params) {
                mIsListening = true;
                mWebView.post(new Runnable() {
                    @Override
                    public void run() {
                        mWebView.evaluateJavascript("if (typeof onNativeSpeechStart === 'function') { onNativeSpeechStart(); }", null);
                    }
                });
            }

            @Override
            public void onBeginningOfSpeech() {}

            @Override
            public void onRmsChanged(final float rmsdB) {
                mWebView.post(new Runnable() {
                    @Override
                    public void run() {
                        mWebView.evaluateJavascript("if (typeof onNativeSpeechVolume === 'function') { onNativeSpeechVolume(" + rmsdB + "); }", null);
                    }
                });
            }

            @Override
            public void onBufferReceived(byte[] buffer) {}

            @Override
            public void onEndOfSpeech() {
                mIsListening = false;
                mWebView.post(new Runnable() {
                    @Override
                    public void run() {
                        mWebView.evaluateJavascript("if (typeof onNativeSpeechEnd === 'function') { onNativeSpeechEnd(); }", null);
                    }
                });
            }

            @Override
            public void onError(final int error) {
                mIsListening = false;
                final String msg = "Speech code " + error;
                mWebView.post(new Runnable() {
                    @Override
                    public void run() {
                        mWebView.evaluateJavascript("if (typeof onNativeSpeechError === 'function') { onNativeSpeechError('" + msg + "'); }", null);
                    }
                });
            }

            @Override
            public void onResults(Bundle results) {
                mIsListening = false;
                ArrayList<String> matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (matches != null && !matches.isEmpty()) {
                    final String spokenText = matches.get(0).replace("'", "\\'");
                    mWebView.post(new Runnable() {
                        @Override
                        public void run() {
                            mWebView.evaluateJavascript("if (typeof onNativeSpeechResult === 'function') { onNativeSpeechResult('" + spokenText + "'); }", null);
                        }
                    });
                }
            }

            @Override
            public void onPartialResults(Bundle partialResults) {
                ArrayList<String> matches = partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (matches != null && !matches.isEmpty()) {
                    final String partialText = matches.get(0).replace("'", "\\'");
                    mWebView.post(new Runnable() {
                        @Override
                        public void run() {
                            mWebView.evaluateJavascript("if (typeof onNativeSpeechPartial === 'function') { onNativeSpeechPartial('" + partialText + "'); }", null);
                        }
                    });
                }
            }

            @Override
            public void onEvent(int eventType, Bundle params) {}
        });

        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);

        String targetLocale = "en-IN";
        if (langCode != null) {
            String lc = langCode.toLowerCase();
            if (lc.contains("hi") || lc.contains("hin")) targetLocale = "hi-IN";
            else if (lc.contains("te") || lc.contains("tel")) targetLocale = "te-IN";
            else if (lc.contains("ta") || lc.contains("tam")) targetLocale = "ta-IN";
            else if (lc.contains("kn") || lc.contains("kan")) targetLocale = "kn-IN";
            else if (lc.contains("ml") || lc.contains("mal")) targetLocale = "ml-IN";
            else if (lc.contains("bn") || lc.contains("ben")) targetLocale = "bn-IN";
            else if (lc.contains("mr") || lc.contains("mar")) targetLocale = "mr-IN";
            else targetLocale = "en-IN";
        }
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, targetLocale);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, targetLocale);
        intent.putExtra("android.speech.extra.EXTRA_ADDITIONAL_LANGUAGES", new String[]{targetLocale, "en-IN"});

        mSpeechRecognizer.startListening(intent);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == RC_CHOOSE_ACCOUNT) {
            if (resultCode == RESULT_OK && data != null) {
                String accountName = data.getStringExtra(AccountManager.KEY_ACCOUNT_NAME);
                if (accountName != null && !accountName.isEmpty()) {
                    final String safeEmail = accountName.replace("'", "\\'");
                    mWebView.post(new Runnable() {
                        @Override
                        public void run() {
                            mWebView.evaluateJavascript("if (typeof handleNativeGoogleSignIn === 'function') { handleNativeGoogleSignIn('" + safeEmail + "'); }", null);
                        }
                    });
                    return;
                }
            }
            mWebView.post(new Runnable() {
                @Override
                public void run() {
                    mWebView.evaluateJavascript("if (typeof openGoogleAccountModal === 'function') { openGoogleAccountModal(); }", null);
                }
            });
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == RC_RECORD_AUDIO) {
            if (grantResults != null && grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        startNativeSpeech(null);
                    }
                });
            }
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleDeepLink(intent);
    }

    private void handleDeepLink(Intent intent) {
        if (intent != null && intent.getData() != null) {
            final String deepUrl = intent.getData().toString();
            if (deepUrl.contains("access_token=") || deepUrl.contains("refresh_token=") || deepUrl.contains("karyavaani://") || deepUrl.contains("error=")) {
                mPendingAuthUrl = deepUrl;
                String fragmentOrQuery = "";
                if (deepUrl.contains("#")) {
                    fragmentOrQuery = "#" + deepUrl.substring(deepUrl.indexOf("#") + 1);
                } else if (deepUrl.contains("?")) {
                    fragmentOrQuery = "?" + deepUrl.substring(deepUrl.indexOf("?") + 1);
                }
                final String targetUrl = "file:///android_asset/index.html" + fragmentOrQuery;
                if (mWebView != null) {
                    mWebView.post(new Runnable() {
                        @Override
                        public void run() {
                            mWebView.loadUrl(targetUrl);
                        }
                    });
                }
            }
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            Window window = getWindow();
            window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
            window.setStatusBarColor(0xFF1E1B4B); // KaryaVaani brand color
        }

        try {
            mTTS = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
                @Override
                public void onInit(int status) {
                    if (status == TextToSpeech.SUCCESS && mTTS != null) {
                        try {
                            mTTS.setLanguage(new Locale("en", "IN"));
                        } catch (Exception e) {}
                    }
                }
            });
        } catch (Exception e) {}

        mWebView = new WebView(this);
        setContentView(mWebView);

        WebSettings settings = mWebView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        
        // Native mobile 1:1 scaling (no wide desktop zoom-out)
        settings.setUseWideViewPort(false);
        settings.setLoadWithOverviewMode(false);
        settings.setTextZoom(100);

        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(true);
        settings.setUserAgentString("Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36");

        mWebView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

        mWebView.setWebViewClient(new WebViewClient() {
            private boolean handleUrl(final WebView view, final String url) {
                if (url == null) return false;

                if (url.startsWith("https://naonrgmmqbipjdwgtalg.supabase.co") && url.contains("code=") && !url.contains("access_token=")) {
                    return false;
                }

                if (url.contains("access_token=") || url.contains("refresh_token=") ||
                    url.startsWith("karyavaani://") || url.startsWith("http://localhost:3000") ||
                    url.contains("error_description=")) {

                    mPendingAuthUrl = url;
                    String fragmentOrQuery = "";
                    if (url.contains("#")) {
                        fragmentOrQuery = "#" + url.substring(url.indexOf("#") + 1);
                    } else if (url.contains("?")) {
                        fragmentOrQuery = "?" + url.substring(url.indexOf("?") + 1);
                    }

                    final String targetUrl = "file:///android_asset/index.html" + fragmentOrQuery;
                    view.post(new Runnable() {
                        @Override
                        public void run() {
                            view.loadUrl(targetUrl);
                        }
                    });
                    return true;
                }

                if (url.startsWith("https://naonrgmmqbipjdwgtalg.supabase.co") ||
                    url.startsWith("https://accounts.google.com") ||
                    url.startsWith("https://appleid.apple.com") ||
                    url.startsWith("file:///android_asset/")) {
                    return false;
                }

                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    startActivity(intent);
                    return true;
                } catch (Exception e) {
                    return false;
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleUrl(view, url);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    Uri uri = request.getUrl();
                    if (uri != null) {
                        return handleUrl(view, uri.toString());
                    }
                }
                return false;
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                if (url != null && (url.contains("access_token=") || url.startsWith("karyavaani://") || url.startsWith("http://localhost:3000"))) {
                    handleUrl(view, url);
                }
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (mPendingAuthUrl != null && url != null && url.startsWith("file:///android_asset/")) {
                    final String safeUrl = mPendingAuthUrl.replace("'", "\\'");
                    mPendingAuthUrl = null;
                    view.evaluateJavascript("if (typeof handleSupabaseAuthCallback === 'function') { handleSupabaseAuthCallback('" + safeUrl + "'); }", null);
                }
            }
        });

        mWebView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                request.grant(request.getResources());
            }
        });

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, RC_RECORD_AUDIO);
            }
        }

        mWebView.loadUrl("file:///android_asset/index.html");
        handleDeepLink(getIntent());
    }

    @Override
    protected void onDestroy() {
        if (mSpeechRecognizer != null) {
            try { mSpeechRecognizer.destroy(); } catch (Exception e) {}
            mSpeechRecognizer = null;
        }
        if (mTTS != null) {
            try { mTTS.stop(); mTTS.shutdown(); } catch (Exception e) {}
            mTTS = null;
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (mWebView != null && mWebView.canGoBack()) {
            mWebView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
