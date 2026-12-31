import type { NextConfig } from 'next'

const config: NextConfig = {
  output: 'export',
  trailingSlash: true, // /page/index.html, so GitHub Pages answers both /page and /page/.
  images: { unoptimized: true },
}

export default config
