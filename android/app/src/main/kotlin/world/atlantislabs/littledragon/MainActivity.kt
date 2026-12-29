package world.atlantislabs.littledragon

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Bundle
import android.view.View
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.ByteArrayInputStream
import java.io.IOException

/** A shell around the web app. Its files come from inside the app (assets/web); see FILE_BY_HASH for the one exception. */
class MainActivity : Activity() {
    private lateinit var web: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        web = WebView(this)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true // progress and the parent's settings
        web.settings.allowFileAccess = false
        web.settings.allowContentAccess = false
        web.settings.mediaPlaybackRequiresUserGesture = false // the dragon speaks first
        web.settings.textZoom = 100 // the page sizes its own text to fit
        web.setBackgroundColor(0xFFFFF8EE.toInt())
        web.isHapticFeedbackEnabled = false
        web.webViewClient = Page()
        setContentView(web)
        web.loadUrl(HOME)
    }

    private inner class Page : WebViewClient() {
        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
            val path = request.url.path.orEmpty().trimStart('/').ifEmpty { "index.html" }
            if (request.url.host == HOST && ".." !in path) {
                try {
                    return WebResourceResponse(TYPES[path.substringAfterLast('.')] ?: "application/octet-stream", null, assets.open("web/$path"))
                } catch (_: IOException) {
                    // not one of ours: 404 below
                }
            }
            val download = request.url.scheme == "https" && request.url.host != HOST && request.method == "GET"
            if (download && FILE_BY_HASH.matches(request.url.path.orEmpty())) return null // from the network
            return WebResourceResponse("text/plain", "utf-8", 404, "Not found", emptyMap(), ByteArrayInputStream(ByteArray(0)))
        }

        // nothing a child taps leaves the app
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = request.url.toString() != HOME
    }

    // back goes one screen back, like the page's own arrow; on the home screen it leaves the app
    @Deprecated("Deprecated in Java")
    @SuppressLint("GestureBackNavigation", "MissingSuperCall")
    override fun onBackPressed() = web.evaluateJavascript(BACK) { if (it != "true") moveTaskToBack(true) }

    @Suppress("DEPRECATION")
    override fun onWindowFocusChanged(focused: Boolean) {
        super.onWindowFocusChanged(focused)
        if (focused) window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or
            View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
    }

    override fun onPause() { super.onPause(); web.onPause() }
    override fun onResume() { super.onResume(); web.onResume() }
    override fun onDestroy() { web.destroy(); super.onDestroy() }

    private companion object {
        const val HOST = "appassets.androidplatform.net" // set aside by Google for pages inside apps
        const val HOME = "https://$HOST/"
        const val BACK = "(()=>{const b=document.querySelector('.activity-top .round-btn, .dashboard-top .round-btn, .parent-gate .round-btn');" +
            "if(b)b.click();return !!b})()"
        val FILE_BY_HASH = Regex("/[0-9a-f]{64}") // a game a parent downloads (docs/08 NAP-16); the page checks the hash
        val TYPES = mapOf(
            "html" to "text/html", "js" to "text/javascript", "css" to "text/css", "json" to "application/json",
            "webp" to "image/webp", "svg" to "image/svg+xml", "png" to "image/png", "mp3" to "audio/mpeg",
        )
    }
}
