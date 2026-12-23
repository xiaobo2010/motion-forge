import {createRequire} from 'node:module'
import {checkMotion} from '../tests/browser.mjs'
import {checkKits} from '../tests/kits.mjs'
import {checkGlass} from '../tests/glass.mjs'
import {checkModel} from '../tests/model.mjs'
import {checkScene} from '../tests/goc.mjs'

const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
try {
  await checkMotion(browser)
  await checkKits(browser)
  await checkGlass(browser)
  await checkModel(browser)
  await checkScene(browser)
  console.log('PASS Chromium',browser.version(),'CSS, pixels, lifecycle, reduced motion, scene parity, kits')
} finally {await browser.close()}
