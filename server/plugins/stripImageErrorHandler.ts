// NuxtImg gives every server-rendered <img> an inline handler,
// onerror="this.setAttribute('data-error', 1)", so it can replay load errors
// that happen before hydration. The CSP blocks inline handlers
// (script-src-attr 'none'), and no component listens for those errors, so the
// attribute only made Firefox send a violation report for every image of a
// page (and spend the report rate limit on them).
const NUXT_IMG_ERROR_HANDLER = ` onerror="this.setAttribute(&#39;data-error&#39;, 1)"`

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    html.body = html.body.map((chunk) => chunk.replaceAll(NUXT_IMG_ERROR_HANDLER, ''))
  })
})
