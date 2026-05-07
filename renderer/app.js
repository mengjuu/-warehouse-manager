/* ========== 数据层 ========== */
let stockList = []

async function loadData() {
  stockList = await window.store.getStockList()
}

async function saveData() {
  await window.store.saveStockList(stockList)
}

/* ========== Toast ========== */
let toastTimer = null

function showToast(msg) {
  const el = document.getElementById('toast')
  el.textContent = msg
  el.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800)
}

/* ========== 导航 ========== */
function switchView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'))
  document.getElementById('view-' + name).classList.add('active')

  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'))
  document.querySelector('.nav-item[data-view="' + name + '"]').classList.add('active')

  if (name === 'home') refreshHome()
  if (name === 'stock') refreshStock()
}

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.view))
})

/* ========== 侧边栏 & 首页统计 ========== */
function updateAllStats() {
  const count = stockList.length
  const total = stockList.reduce((s, i) => s + Number(i.num || 0), 0)

  document.getElementById('footer-count').textContent = count
  document.getElementById('footer-total').textContent = total
  document.getElementById('home-count').textContent = count
  document.getElementById('home-total').textContent = total
}

function refreshHome() {
  updateAllStats()
}

/* ========== 入库 ========== */
const inBarcode = document.getElementById('in-barcode')
const inName = document.getElementById('in-name')
const inType = document.getElementById('in-type')
const inCurrent = document.getElementById('in-current')
const inNum = document.getElementById('in-num')
const inMatchHint = document.getElementById('in-match-hint')

inBarcode.addEventListener('input', () => {
  const val = inBarcode.value.trim()
  if (!val) {
    inName.value = ''
    inType.value = ''
    inCurrent.value = ''
    inMatchHint.style.display = 'none'
    return
  }
  const item = stockList.find(i => i.barcode.startsWith(val))
  if (item) {
    inName.value = item.name || ''
    inType.value = item.type || ''
    inCurrent.value = item.num || 0
    inMatchHint.style.display = 'block'
  } else {
    inName.value = ''
    inType.value = ''
    inCurrent.value = ''
    inMatchHint.style.display = 'none'
  }
})

document.getElementById('btn-submit-in').addEventListener('click', () => {
  const barcode = inBarcode.value.trim()
  const name = inName.value.trim()
  const type = inType.value.trim()
  const num = parseInt(inNum.value, 10)

  if (!barcode) return showToast('请输入条码')
  if (!Number.isInteger(num) || num <= 0) return showToast('数量需为大于 0 的整数')

  const index = stockList.findIndex(i => i.barcode === barcode)
  if (index >= 0) {
    stockList[index] = {
      ...stockList[index],
      name: name || stockList[index].name,
      type: type || stockList[index].type,
      num: Number(stockList[index].num || 0) + num
    }
  } else {
    stockList.unshift({ barcode, name, type, num })
  }

  saveData().then(() => {
    showToast('入库成功')
    resetInForm()
    updateAllStats()
  })
})

document.getElementById('btn-reset-in').addEventListener('click', resetInForm)

function resetInForm() {
  inBarcode.value = ''
  inName.value = ''
  inType.value = ''
  inCurrent.value = ''
  inNum.value = 1
  inMatchHint.style.display = 'none'
}

/* ========== 出库 ========== */
const outBarcode = document.getElementById('out-barcode')
const outCurrent = document.getElementById('out-current')
const outNum = document.getElementById('out-num')
const outPreview = document.getElementById('out-preview')
const outPreviewName = document.getElementById('out-preview-name')
const outPreviewMeta = document.getElementById('out-preview-meta')

outBarcode.addEventListener('input', () => {
  const val = outBarcode.value.trim()
  if (!val) {
    outCurrent.value = ''
    outPreview.style.display = 'none'
    return
  }
  const item = stockList.find(i => i.barcode.startsWith(val))
  if (item) {
    outCurrent.value = item.num || 0
    outPreviewName.textContent = item.name || '未命名商品'
    outPreviewMeta.textContent = (item.type || '未分类') + ' · 当前库存 ' + (item.num || 0)
    outPreview.style.display = 'block'
  } else {
    outCurrent.value = ''
    outPreviewName.textContent = '未找到商品'
    outPreviewMeta.textContent = '该条码不在库存中'
    outPreview.style.display = 'block'
  }
})

document.getElementById('btn-submit-out').addEventListener('click', () => {
  const barcode = outBarcode.value.trim()
  const num = parseInt(outNum.value, 10)

  if (!barcode) return showToast('请输入条码')
  if (!Number.isInteger(num) || num <= 0) return showToast('数量需为大于 0 的整数')

  const index = stockList.findIndex(i => i.barcode === barcode)
  if (index === -1) return showToast('商品不存在')

  const current = Number(stockList[index].num || 0)
  if (num > current) return showToast('库存不足')

  stockList[index].num = current - num
  saveData().then(() => {
    showToast('出库成功')
    resetOutForm()
    updateAllStats()
  })
})

document.getElementById('btn-reset-out').addEventListener('click', resetOutForm)

function resetOutForm() {
  outBarcode.value = ''
  outCurrent.value = ''
  outNum.value = 1
  outPreview.style.display = 'none'
}

/* ========== 库存查询 ========== */
const stockSearch = document.getElementById('stock-search')
const stockListEl = document.getElementById('stock-list')
const stockEmpty = document.getElementById('stock-empty')
const emptyReason = document.getElementById('empty-reason')

stockSearch.addEventListener('input', refreshStock)

function refreshStock() {
  const kw = stockSearch.value.trim().toLowerCase()
  const list = kw
    ? stockList.filter(i =>
        [i.name, i.type, i.barcode].some(v => String(v || '').toLowerCase().includes(kw))
      )
    : stockList

  const total = list.reduce((s, i) => s + Number(i.num || 0), 0)
  document.getElementById('search-count').textContent = list.length
  document.getElementById('search-total').textContent = total

  if (list.length === 0) {
    stockListEl.innerHTML = ''
    stockEmpty.style.display = 'flex'
    emptyReason.textContent = kw ? '没有找到匹配的商品' : '请先完成商品入库'
  } else {
    stockEmpty.style.display = 'none'
    stockListEl.innerHTML = list.map(i => `
      <div class="stock-card">
        <div class="stock-top">
          <div>
            <div class="stock-name">${escHtml(i.name || '未命名商品')}</div>
            <div class="stock-type">${escHtml(i.type || '未分类')}</div>
          </div>
          <div class="stock-num">${i.num || 0}</div>
        </div>
        <div class="stock-barcode">条码：${escHtml(i.barcode)}</div>
      </div>
    `).join('')
  }
}

function escHtml(s) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  return String(s).replace(/[&<>"']/g, c => map[c])
}

/* ========== 启动 ========== */
loadData().then(() => {
  updateAllStats()
  refreshHome()
})
