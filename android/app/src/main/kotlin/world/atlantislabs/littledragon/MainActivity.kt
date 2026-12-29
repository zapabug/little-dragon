package world.atlantislabs.littledragon

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Build
import android.os.Bundle
import android.view.MotionEvent
import android.view.View
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.window.OnBackInvokedDispatcher
import java.io.ByteArrayInputStream
import java.io.IOException
import kotlin.math.abs

/** A shell around the web app. Its files come from inside the app (assets/web); see FILE_BY_HASH for the one exception. */
class MainActivity : Activity() {
    private lateinit var web: WebView
    private var swipeFrom: Pair<Float, Float>? = null // where a finger came in at the left or right edge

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
        // Android 16 no longer calls onBackPressed
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT) { goBack(leave = true) }
        }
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

    // one screen back, like the page's own arrow; on the home screen Android's back leaves the app
    private fun goBack(leave: Boolean) = web.evaluateJavascript(BACK) { if (it != "true" && leave) moveTaskToBack(true) }

    @Deprecated("Deprecated in Java")
    @SuppressLint("GestureBackNavigation", "MissingSuperCall")
    override fun onBackPressed() = goBack(leave = true) // Android 12 and older

    // A swipe in from the left or right edge goes back (docs/08 NAP-18). With its bars hidden Android only shows
    // them on the first swipe. When Android does take the swipe itself, this one is cancelled, so back runs once.
    override fun dispatchTouchEvent(event: MotionEvent): Boolean {
        val dp = resources.displayMetrics.density
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                val atEdge = event.x < EDGE_DP * dp || event.x > web.width - EDGE_DP * dp
                swipeFrom = if (atEdge) event.x to event.y else null
            }
            MotionEvent.ACTION_POINTER_DOWN, MotionEvent.ACTION_CANCEL -> swipeFrom = null
            MotionEvent.ACTION_UP -> swipeFrom?.let { (x, y) ->
                swipeFrom = null
                val across = if (x < web.width / 2) event.x - x else x - event.x
                if (across > SWIPE_DP * dp && across > 2 * abs(event.y - y)) goBack(leave = false)
            }
        }
        return super.dispatchTouchEvent(event)
    }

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
        const val EDGE_DP = 24
        const val SWIPE_DP = 72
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
