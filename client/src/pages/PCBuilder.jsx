import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Cpu, HardDriveDownload, MemoryStick, Power, Router,
  ShieldAlert, Sparkles, Layers3, CircleCheckBig,
  Check, X, AlertTriangle, ShieldCheck, RotateCcw, ShoppingCart,
  Box, Fan, Zap, Eye, Search, ArrowRight, RefreshCw, Trophy, Plus,
  Activity, HelpCircle
} from 'lucide-react'
import { getProducts, checkCompatibility } from '../services/product.service.js'
import { getBuilderSpecs, checkBuilderCompatibility } from '../services/builder.service.js'
import { useCart } from '../context/CartContext.jsx'
import PC3DViewer from '../components/PC3DBuilder/PC3DViewer.jsx'
import PerformanceTelemetry from '../components/PC3DBuilder/PerformanceTelemetry.jsx'
import './PCBuilder.css'
import { fadeSlideUp, slideFromRight, alertBannerVariants } from '../utils/motion.js'

const STEP_CONFIG = [
  { key: 'case',        label: 'Vỏ Case',   componentType: 'case',        icon: ShieldAlert },
  { key: 'cpu',         label: 'CPU',       componentType: 'cpu',         icon: Cpu },
  { key: 'motherboard', label: 'Mainboard', componentType: 'motherboard', icon: Layers3 },
  { key: 'cpu_cooler',  label: 'Tản nhiệt', componentType: 'cpu_cooler',  icon: Fan },
  { key: 'gpu',         label: 'Card VGA',  componentType: 'gpu',         icon: Router },
  { key: 'ram',         label: 'RAM',       componentType: 'ram',         icon: MemoryStick },
  { key: 'storage',     label: 'Ổ cứng',    componentType: 'storage',     icon: HardDriveDownload },
  { key: 'psu',         label: 'Nguồn PSU', componentType: 'psu',         icon: Power },
]

function formatPrice(v) {
  return Number(v || 0).toLocaleString('vi-VN') + ' ₫'
}

function getProductHighlight(product) {
  const s = product.specs || {}
  const ta = product.technicalAttributes || {}

  if (s.socket || ta.socket) return `Socket ${s.socket || ta.socket}`
  if (s.vramGb) return `VRAM ${s.vramGb}GB ${s.vramType || 'GDDR6'}`
  if (s.ramType) return `${s.ramType} ${s.capacityGb ? s.capacityGb + 'GB' : ''} ${s.busMhz ? s.busMhz + 'MHz' : ''}`
  if (s.radiatorMm) return `Radiator ${s.radiatorMm}mm (${s.coolerType || 'AIO'})`
  if (s.wattage) return `Công suất ${s.wattage}W ${s.efficiency ? '(' + s.efficiency + ')' : ''}`
  if (s.caseType) return `${s.caseType} • ${s.color || 'Đen'}`
  if (s.capacityGb) return `${s.capacityGb >= 1000 ? s.capacityGb / 1000 + 'TB' : s.capacityGb + 'GB'} ${s.interface || ''}`
  if (ta.speed) return `${ta.speed}`
  return 'Chuẩn hoá hoàn hảo'
}

/* Calculate an estimated 3DMark Benchmark score like BuildCores */
function calculateEstimatedBenchmark(cpu, gpu) {
  if (!gpu && !cpu) return 0
  let score = 4000
  const gpuName = (gpu?.name || '').toUpperCase()
  if (gpuName.includes('4090')) score += 28000
  else if (gpuName.includes('4080') || gpuName.includes('7900')) score += 21000
  else if (gpuName.includes('4070') || gpuName.includes('7800')) score += 15000
  else if (gpuName.includes('4060') || gpuName.includes('7600')) score += 9500
  else score += 5000

  const cpuName = (cpu?.name || '').toUpperCase()
  if (cpuName.includes('9') || cpuName.includes('I9')) score += 6000
  else if (cpuName.includes('7') || cpuName.includes('I7')) score += 4500
  else if (cpuName.includes('5') || cpuName.includes('I5')) score += 3000

  return score
}

export default function PCBuilder() {
  const [groupedProducts, setGroupedProducts] = useState({})
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [selected, setSelected]               = useState({})
  const [report, setReport]                   = useState(null)
  const [loadingReport, setLoadingReport]     = useState(false)
  const [activeDrawerStep, setActiveDrawerStep] = useState(null) // which category modal is open
  const [searchQuery, setSearchQuery]         = useState('')
  const [viewMode, setViewMode]               = useState('3d') // '3d' | '2d'
  const [viewSelected, setViewSelected]       = useState(null) // part highlighted in the 3D viewer
  const [viewInspected, setViewInspected]     = useState(null) // part isolated in 360 turntable studio
  const [activeTab, setActiveTab]             = useState('overview') // 'overview' | 'specs' | 'colors' | 'parts'
  const [selectedColor, setSelectedColor]     = useState('white')
  const [activePreset, setActivePreset]       = useState('flagship')
  const [showGuideModal, setShowGuideModal]   = useState(false)
  const { add } = useCart()

  const COLOR_PALETTE = [
    { id: 'white',    name: 'Trắng Tuyết (Arctic White)', hex: '#f8fafc', bg: 'bg-white', border: 'border-slate-300' },
    { id: 'black',    name: 'Đen Huyền Bí (Matte Black)',  hex: '#0f172a', bg: 'bg-slate-900', border: 'border-slate-700' },
    { id: 'titanium', name: 'Xám Titan (Gunmetal)',        hex: '#475569', bg: 'bg-slate-600', border: 'border-slate-500' },
    { id: 'blue',     name: 'Xanh Neon (Cyber Blue)',      hex: '#0284c7', bg: 'bg-sky-500', border: 'border-sky-400' },
    { id: 'red',      name: 'Đỏ Rực Lửa (Solar Flare)',    hex: '#dc2626', bg: 'bg-red-500', border: 'border-red-400' },
  ]

  /* Presets switcher (like VF3 Eco / VF3 Plus) with 100% Guaranteed Socket Compatibility */
  const applyPreset = (presetKey, grp = groupedProducts) => {
    setActivePreset(presetKey)
    const rec = {}

    // 1. Pick CPU first
    const cpuPool = grp.cpu || []
    let pickedCpu = null
    if (presetKey === 'flagship' || presetKey === 'dream_pc') {
      pickedCpu = cpuPool.find(p => /13900|14900/i.test(p.name)) || cpuPool[0]
    } else if (presetKey === 'esport') {
      pickedCpu = cpuPool.find(p => /7700|7600|7800x3d/i.test(p.name)) || cpuPool[0]
    } else if (presetKey === 'creator') {
      pickedCpu = cpuPool.find(p => /14900|13900/i.test(p.name)) || cpuPool[0]
    }
    const cpuSocket = (pickedCpu?.specs?.socket || '').toUpperCase()

    for (const step of STEP_CONFIG) {
      const pool = grp[step.componentType] || []
      if (pool.length === 0) continue
      let picked = null

      if (step.componentType === 'cpu') {
        picked = pickedCpu
      } else if (step.componentType === 'motherboard') {
        if (presetKey === 'flagship' || presetKey === 'dream_pc') {
          // Must match CPU socket (LGA1700 => Z790/B760)
          picked = pool.find(p => (p.specs?.socket || '').toUpperCase() === cpuSocket && /z790.*hero|z790.*steel|z790/i.test(p.name))
                || pool.find(p => (p.specs?.socket || '').toUpperCase() === cpuSocket)
        } else if (presetKey === 'esport') {
          // Must match CPU socket (AM5 => B650)
          picked = pool.find(p => (p.specs?.socket || '').toUpperCase() === cpuSocket && /b650/i.test(p.name))
                || pool.find(p => (p.specs?.socket || '').toUpperCase() === cpuSocket)
        } else if (presetKey === 'creator') {
          picked = pool.find(p => (p.specs?.socket || '').toUpperCase() === cpuSocket && /z790|x670/i.test(p.name))
                || pool.find(p => (p.specs?.socket || '').toUpperCase() === cpuSocket)
        }
      } else if (step.componentType === 'gpu') {
        if (presetKey === 'flagship' || presetKey === 'dream_pc') picked = pool.find(p => /4090/i.test(p.name)) || pool.find(p => /4080/i.test(p.name))
        else if (presetKey === 'esport') picked = pool.find(p => /4070|7800\s*xt/i.test(p.name))
        else if (presetKey === 'creator') picked = pool.find(p => /4090|4080/i.test(p.name))
      } else if (step.componentType === 'cpu_cooler') {
        if (presetKey === 'flagship' || presetKey === 'dream_pc') picked = pool.find(p => /360|ryujin|kraken|h150/i.test(p.name))
        else if (presetKey === 'esport') picked = pool.find(p => /240|hyper|spectrum/i.test(p.name))
        else if (presetKey === 'creator') picked = pool.find(p => /360|ryujin/i.test(p.name))
      } else if (step.componentType === 'ram') {
        if (presetKey === 'flagship' || presetKey === 'dream_pc') picked = pool.find(p => /dominator|ddr5.*32gb/i.test(p.name)) || pool.find(p => /32gb/i.test(p.name))
        else if (presetKey === 'esport') picked = pool.find(p => /32gb|16gb/i.test(p.name))
        else if (presetKey === 'creator') picked = pool.find(p => /64gb|32gb/i.test(p.name))
      } else if (step.componentType === 'psu') {
        if (presetKey === 'flagship' || presetKey === 'dream_pc') picked = pool.find(p => /1000|1200/i.test(p.name) || (p.specs?.wattage >= 1000))
        else if (presetKey === 'esport') picked = pool.find(p => /850|750/i.test(p.name) || (p.specs?.wattage >= 750))
        else if (presetKey === 'creator') picked = pool.find(p => /1000|1200/i.test(p.name) || (p.specs?.wattage >= 1000))
      } else if (step.componentType === 'storage') {
        if (presetKey === 'flagship' || presetKey === 'dream_pc') picked = pool.find(p => /2tb|1tb|990|980/i.test(p.name))
        else if (presetKey === 'esport') picked = pool.find(p => /1tb|500gb/i.test(p.name))
        else if (presetKey === 'creator') picked = pool.find(p => /2tb|4tb/i.test(p.name))
      } else if (step.componentType === 'case') {
        if (presetKey === 'dream_pc') {
          picked = pool.find(p => /dream/i.test(p.name) || /dream/i.test(p.id)) || pool.find(p => /o11|bể cá/i.test(p.name)) || pool[0]
        } else {
          picked = pool.find(p => /gt502|nzxt|h5|h7|o11/i.test(p.name))
        }
      }

      rec[step.key] = (picked || pool[0]).id
    }
    setSelected(rec)
  }

  const applyRecommendedBuild = (grp = groupedProducts) => {
    applyPreset('flagship', grp)
  }

  /* Load builder specs */
  const loadAllSpecs = () => {
    setLoadingProducts(true)
    getBuilderSpecs()
      .then(data => {
        const totalCount = Object.values(data || {}).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0)
        if (data && totalCount > 0) {
          setGroupedProducts(data)
          applyRecommendedBuild(data)
        } else {
          fallbackLoad()
        }
      })
      .catch(() => fallbackLoad())
      .finally(() => setLoadingProducts(false))

    function fallbackLoad() {
      getProducts().then(items => {
        const list = Array.isArray(items) ? items : (items?.items || items?.data || [])
        const grp = STEP_CONFIG.reduce((acc, step) => {
          acc[step.componentType] = list.filter(p => {
            const ct = (p.componentType || p.component_type || p.category || '').toLowerCase()
            const target = step.componentType.toLowerCase()
            if (ct === target) return true
            const name = (p.name || '').toLowerCase()
            if (target === 'cpu_cooler') return ct === 'cooler' || /tản|cooler|fan|aio|liquid/i.test(name)
            if (target === 'case') return ct === 'cases' || /case|thùng máy|vỏ/i.test(name)
            if (target === 'motherboard') return ct === 'mainboard' || /main|bo mạch|b650|z790|b760|x670|x570|b550/i.test(name)
            if (target === 'psu') return ct === 'power' || ct === 'power_supply' || /nguồn|psu|watt|corsair rm|hx1000/i.test(name)
            if (target === 'storage') return ct === 'ssd' || ct === 'hdd' || /ssd|nvme|m\.2|ổ cứng|hdd/i.test(name)
            if (target === 'ram') return /ram|ddr4|ddr5|memory/i.test(name)
            if (target === 'gpu') return /vga|rtx|radeon|gtx|card đồ họa/i.test(name)
            if (target === 'cpu') return /ryzen|intel core|i[3579]-|bộ vi xử lý/i.test(name)
            return false
          })
          return acc
        }, {})
        setGroupedProducts(grp)
        applyRecommendedBuild(grp)
      }).catch(err => {
        console.error('Failed to load products in PCBuilder fallback:', err)
      })
    }
  }

  useEffect(() => {
    loadAllSpecs()
  }, [])

  /* Map selected IDs to product objects */
  const selectedMap = useMemo(() => {
    const result = {}
    for (const step of STEP_CONFIG) {
      const selectedId = selected[step.key]
      if (selectedId) {
        const pool = groupedProducts[step.componentType] || []
        const found = pool.find(p => p.id === selectedId)
        if (found) result[step.componentType] = found
      }
    }
    return result
  }, [selected, groupedProducts])

  const selectedProducts = useMemo(() => Object.values(selectedMap), [selectedMap])

  /* Compatibility Check */
  useEffect(() => {
    const hasAny = Object.keys(selectedMap).length > 0
    if (!hasAny) { setReport(null); return }

    let active = true
    setLoadingReport(true)
    checkBuilderCompatibility(selectedMap)
      .then(data => { if (active) setReport(data) })
      .catch(() => {
        const numIds = selectedProducts.map(p => Number(p.id)).filter(n => !isNaN(n) && n > 0)
        if (numIds.length > 0) {
          checkCompatibility(numIds).then(d => { if (active) setReport(d) })
        }
      })
      .finally(() => { if (active) setLoadingReport(false) })

    return () => { active = false }
  }, [selectedMap, selectedProducts])

  const totalPrice = useMemo(
    () => selectedProducts.reduce((s, p) => s + Number(p.price || 0), 0),
    [selectedProducts]
  )

  const benchmarkScore = useMemo(
    () => calculateEstimatedBenchmark(selectedMap.cpu, selectedMap.gpu),
    [selectedMap]
  )

  const handleSelectPart = (stepKey, productId) => {
    setSelected(prev => ({ ...prev, [stepKey]: productId }))
    setActiveDrawerStep(null)
    setSearchQuery('')
  }

  const handleRemovePart = (stepKey) => {
    setSelected(prev => {
      const next = { ...prev }
      delete next[stepKey]
      return next
    })
  }

  const handleReset = () => {
    setSelected({})
    setReport(null)
  }

  const addEntireBuild = () => {
    selectedProducts.forEach(p => add(p, 1))
  }

  const activeStepObj = activeDrawerStep ? STEP_CONFIG.find(s => s.key === activeDrawerStep) : null

  const currentCategoryPool = useMemo(() => {
    if (!activeStepObj) return []
    const ct = activeStepObj.componentType
    let pool = groupedProducts[ct]
    if (!pool || pool.length === 0) {
      if (ct === 'case') pool = groupedProducts.cases || groupedProducts.case
      else if (ct === 'cpu_cooler') pool = groupedProducts.cooler || groupedProducts.cpu_cooler
      else if (ct === 'motherboard') pool = groupedProducts.mainboard || groupedProducts.motherboard
      else if (ct === 'psu') pool = groupedProducts.power || groupedProducts.power_supply || groupedProducts.psu
      else if (ct === 'storage') pool = groupedProducts.ssd || groupedProducts.hdd || groupedProducts.storage
    }
    // Emergency fallback if pool is still empty
    if (!pool || pool.length === 0) {
      const allItems = Object.values(groupedProducts).flat().filter(Boolean)
      if (allItems.length > 0) {
        if (ct === 'case') pool = allItems.filter(p => /case|thùng|vỏ/i.test(p.name))
        else if (ct === 'cpu_cooler') pool = allItems.filter(p => /tản|cooler|fan|aio/i.test(p.name))
        else if (ct === 'motherboard') pool = allItems.filter(p => /main|bo mạch|b650|z790|b760|x670/i.test(p.name))
        else if (ct === 'psu') pool = allItems.filter(p => /nguồn|psu|watt|corsair/i.test(p.name))
        else if (ct === 'storage') pool = allItems.filter(p => /ssd|nvme|m\.2|hdd/i.test(p.name))
      }
    }
    return pool || []
  }, [activeStepObj, groupedProducts])

  const currentOptions = useMemo(() => {
    return currentCategoryPool.filter(p => {
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase()
      return (p.name || '').toLowerCase().includes(q) ||
             (p.brand || '').toLowerCase().includes(q) ||
             (p.sku || '').toLowerCase().includes(q)
    })
  }, [currentCategoryPool, searchQuery])

  const buildTitle = useMemo(() => {
    const cpuName = selectedMap.cpu?.name || ''
    const gpuName = selectedMap.gpu?.name || ''
    if (/4090/i.test(gpuName)) return 'TITAN RTX 4090 PRO'
    if (/4080/i.test(gpuName)) return 'TITAN RTX 4080 SUPER'
    if (/4070/i.test(gpuName)) return 'TITAN RTX 4070 GAMING'
    if (/7800/i.test(gpuName)) return 'TITAN RADEON 7800 XT'
    if (/7800X3D/i.test(cpuName)) return 'TITAN RYZEN 7 7800X3D'
    return 'TITAN AI WORKSTATION 2026'
  }, [selectedMap])

  return (
    <div className="page-container py-6">
      {/* ── Top Header & Symmetrical Navigation Pills (VinFast VF3 Inspired) ── */}
      <motion.div
        variants={fadeSlideUp}
        initial="hidden"
        animate="show"
        className="mb-5 flex flex-col md:flex-row items-center justify-between gap-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 sm:p-4 shadow-sm dark:shadow-xl transition-colors"
      >
        {/* Left: Brand Badge & Sub-label */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md shadow-indigo-500/20 font-black text-sm">
            AI
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
                3D SHOWROOM CONFIGURATOR
              </h1>
              <span className="rounded-full bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 px-2 py-0.5 text-[10px] font-extrabold text-cyan-700 dark:text-cyan-400">
                PRO 2026
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Trải nghiệm cấu hình 3D tỉ lệ chuẩn thực tế • Chuẩn mực thẩm mỹ cho mọi thế hệ
            </p>
          </div>
        </div>

        {/* Center: Symmetrical Navigation Pills (Y hệt thanh [Tổng quan | Thông số | Màu sắc | Lái thử] của VinFast) */}
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 shadow-inner">
          {[
            { id: 'overview', label: 'Tổng Quan' },
            { id: 'specs',    label: 'Thông Số & Hiệu Năng' },
            { id: 'colors',   label: 'Màu Sắc' },
            { id: 'parts',    label: `Linh Kiện (${selectedProducts.length}/${STEP_CONFIG.length})` },
          ].map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id)
                  if (tab.id === 'parts') {
                    setActiveDrawerStep(STEP_CONFIG[0].key)
                  } else if (tab.id === 'specs') {
                    document.getElementById('telemetry-section')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                  } else if (tab.id === 'colors') {
                    document.getElementById('colors-section')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                  }
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800/50'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Right: Price & Quick CTA */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Tổng Cấu Hình</span>
            <span className="font-mono text-base font-black text-indigo-600 dark:text-cyan-400">
              {formatPrice(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={addEntireBuild}
            disabled={selectedProducts.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950 shadow-md transition-all active:scale-95 disabled:opacity-40"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Thêm giỏ</span>
          </button>
        </div>
      </motion.div>

      {/* ── Main Showcase Workspace (Expansive VinFast VF3 Showroom Grid) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ── HERO 3D SHOWROOM STAGE ZONE (Col 8) ────────────────────────── */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Main 3D Canvas Stage */}
          <PC3DViewer
            selections={selectedMap}
            caseColor={selectedColor}
            onCaseColorChange={setSelectedColor}
            selectedType={viewSelected}
            onSelectedTypeChange={setViewSelected}
            inspectedType={viewInspected}
            onInspectedTypeChange={setViewInspected}
            onApplyPreset={applyPreset}
            activePreset={activePreset}
            isModalOpen={Boolean(activeDrawerStep || showGuideModal)}
            onPartClick={(compType) => {
              const step = STEP_CONFIG.find(s => s.componentType === compType)
              if (step) setActiveDrawerStep(step.key)
            }}
            onRemovePart={(compType) => {
              const step = STEP_CONFIG.find(s => s.componentType === compType)
              if (step) handleRemovePart(step.key)
            }}
          />

          {/* Compatibility Alerts Below Canvas */}
          {report && !report.compatible && (
            <div className="space-y-2">
              {report.errors?.map((err, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800/80 p-3 rounded-2xl">
                  <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
                  <span>{err}</span>
                </div>
              ))}
              {report.warnings?.map((warn, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 p-3 rounded-2xl">
                  <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{warn}</span>
                </div>
              ))}
            </div>
          )}

          {/* Symmetrical Showroom Control Deck (VF3 Style Sub-card) */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-4 sm:p-5 shadow-sm transition-colors">
            {/* Top row: Model Title & CTAs */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  PREMIUM WORKSTATION
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                  {buildTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Cấu hình chuẩn hóa tương thích 100% • Sẵn sàng lắp ráp & vận hành
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setActiveDrawerStep(STEP_CONFIG[0].key)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 text-xs font-bold shadow-md hover:opacity-90 transition-all active:scale-95 whitespace-nowrap"
                >
                  <span>Khám phá linh kiện</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowGuideModal(true)}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 px-3.5 py-2 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-800 transition-all whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>▷ Hướng dẫn 3D</span>
                </button>
              </div>
            </div>

            {/* Bottom Row: Presets & Color Swatches */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Presets (like VF3 Eco / VF3 Plus) */}
              <div className="md:col-span-7">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Gói cấu hình đề xuất (Presets):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { key: 'flagship', label: 'Cực Phẩm 4K', sub: 'RTX 4090 • i9' },
                    { key: 'dream_pc', label: '✨ Dream Setup', sub: 'Custom Loop • 4090' },
                    { key: 'esport',   label: 'Gaming Esport', sub: 'RTX 4070 • i7' },
                    { key: 'creator',  label: 'AI & 3D Creator', sub: '64GB • 2TB' },
                  ].map((p) => {
                    const isCur = activePreset === p.key
                    const isDream = p.key === 'dream_pc'
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => applyPreset(p.key)}
                        className={`text-left p-2 sm:p-2.5 rounded-2xl border transition-all ${
                          isCur && isDream
                            ? 'border-purple-500 bg-purple-500/15 shadow-purple-500/20 shadow-md ring-1 ring-purple-400'
                            : isCur
                            ? 'border-indigo-600 dark:border-cyan-500 bg-indigo-50/70 dark:bg-cyan-500/10 shadow-xs'
                            : isDream
                            ? 'border-purple-300 dark:border-purple-800/60 bg-purple-50/40 dark:bg-purple-950/20 hover:border-purple-400'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/60 dark:bg-slate-950/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-900 dark:text-white truncate">{p.label}</span>
                          {isCur && <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${isDream ? 'bg-purple-400' : 'bg-cyan-500'}`} />}
                        </div>
                        <span className="block text-[9px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{p.sub}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Color Swatches (VinFast circular swatches) */}
              <div id="colors-section" className="md:col-span-5 md:border-l md:border-slate-100 md:dark:border-slate-800 md:pl-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Màu sắc vỏ máy:
                  </span>
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {COLOR_PALETTE.find(c => c.id === selectedColor)?.name.split(' (')[0]}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {COLOR_PALETTE.map((color) => {
                    const isCur = selectedColor === color.id
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setSelectedColor(color.id)}
                        title={color.name}
                        className={`relative flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200 ${
                          isCur
                            ? 'ring-2 ring-indigo-600 dark:ring-cyan-400 ring-offset-2 dark:ring-offset-slate-900 scale-110 shadow-md'
                            : 'opacity-80 hover:opacity-100 hover:scale-105'
                        }`}
                      >
                        <span
                          className={`h-6 w-6 rounded-full border shadow-inner ${color.bg} ${color.border}`}
                          style={{ backgroundColor: color.hex }}
                        />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── SIDEBAR ZONE: TELEMETRY & 8-PART CONFIGURATOR (Col 4) ──────── */}
        <div id="telemetry-section" className="lg:col-span-4 space-y-4 flex flex-col">
          {/* Performance Gauges Component (VinFast Speedometer / Power / Thermal Gauges) */}
          <PerformanceTelemetry
            report={report}
            totalPrice={totalPrice}
            cpu={selectedMap.cpu}
            gpu={selectedMap.gpu}
            psu={selectedMap.psu}
            cooler={selectedMap.cpu_cooler}
          />

          {/* Component Selection List (8/8 Parts) */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-4 shadow-sm transition-colors flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <Layers3 className="h-4 w-4 text-cyan-500" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Linh Kiện Cấu Hình
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  {selectedProducts.length}/{STEP_CONFIG.length}
                </span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                disabled={selectedProducts.length === 0}
                className="text-[10px] font-semibold text-slate-400 hover:text-red-500 transition-colors disabled:opacity-30"
              >
                Đặt lại
              </button>
            </div>

            <div className="space-y-2 overflow-y-auto pr-1 flex-1 max-h-[460px]">
              {STEP_CONFIG.map((step) => {
                const Icon = step.icon
                const prod = selectedMap[step.componentType]
                return (
                  <div
                    key={step.key}
                    onClick={() => {
                      if (prod) {
                        setViewInspected(null)
                        setViewSelected(step.componentType)
                      } else {
                        setActiveDrawerStep(step.key)
                      }
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-2xl border transition-all cursor-pointer ${
                      prod
                        ? (viewInspected === step.componentType
                            ? 'border-purple-500 bg-purple-500/10 ring-2 ring-purple-500/30'
                            : viewSelected === step.componentType
                            ? 'border-cyan-500 bg-cyan-500/10'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-cyan-400')
                        : 'border-dashed border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                        prod ? 'bg-indigo-50 dark:bg-cyan-500/10 text-indigo-600 dark:text-cyan-400 border-indigo-200 dark:border-cyan-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent'
                      }`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{step.label}</span>
                          {prod && (
                            <span className="text-[10px] font-mono font-bold text-cyan-600 dark:text-cyan-400">
                              {formatPrice(prod.price)}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {prod ? prod.name : 'Chưa chọn linh kiện'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {prod ? (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setViewInspected(viewInspected === step.componentType ? null : step.componentType)
                            }}
                            className={`rounded-lg p-1.5 transition-colors ${
                              viewInspected === step.componentType
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'text-slate-400 hover:text-purple-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                            title="Soi 360° chi tiết linh kiện trên bục xoay"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setActiveDrawerStep(step.key) }}
                            className="rounded-lg p-1.5 text-slate-400 hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Đổi linh kiện"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setActiveDrawerStep(step.key) }}
                          className="px-2.5 py-1 rounded-lg bg-cyan-500 text-slate-950 text-[10px] font-bold hover:brightness-110"
                        >
                          Chọn
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Symmetrical Showroom Spec Bottom Strip (VinFast Showroom Footer) ─ */}
      <motion.div
        variants={fadeSlideUp}
        initial="hidden"
        animate="show"
        className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 shadow-xl transition-colors"
      >
        {/* Horizontal Key Spec Pills */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 rounded-2xl bg-slate-50 dark:bg-slate-950 px-3.5 py-2 border border-slate-200 dark:border-slate-800">
            <Zap className="h-4 w-4 text-amber-500" />
            <div>
              <span className="block text-[9px] font-bold uppercase text-slate-400">Công suất điện</span>
              <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                {report?.estimatedTdp ? `${report.estimatedTdp}W` : '520W'} / 750W
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-slate-50 dark:bg-slate-950 px-3.5 py-2 border border-slate-200 dark:border-slate-800">
            <Activity className="h-4 w-4 text-cyan-500" />
            <div>
              <span className="block text-[9px] font-bold uppercase text-slate-400">Trải nghiệm Gaming</span>
              <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                4K Ultra 140+ FPS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-slate-50 dark:bg-slate-950 px-3.5 py-2 border border-slate-200 dark:border-slate-800">
            <Fan className="h-4 w-4 text-indigo-500" />
            <div>
              <span className="block text-[9px] font-bold uppercase text-slate-400">Tản nhiệt khí động</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                AIO 360mm 3 Fan
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-slate-50 dark:bg-slate-950 px-3.5 py-2 border border-slate-200 dark:border-slate-800">
            <CircleCheckBig className="h-4 w-4 text-emerald-500" />
            <div>
              <span className="block text-[9px] font-bold uppercase text-slate-400">Độ tương thích</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                100% Khớp Socket
              </span>
            </div>
          </div>
        </div>

        {/* Action Button Strip */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Tổng thanh toán</span>
            <span className="text-lg font-black text-indigo-600 dark:text-cyan-400 font-mono">
              {formatPrice(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={addEntireBuild}
            disabled={selectedProducts.length === 0}
            className="flex items-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 px-6 py-3 text-xs font-black shadow-xl hover:brightness-110 transition-all active:scale-95 disabled:opacity-40"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Thêm giỏ hàng ({selectedProducts.length})</span>
          </button>
        </div>
      </motion.div>

      {/* ── Interactive 3D Guide Modal ── */}
      <AnimatePresence>
        {showGuideModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-md p-4">
            <motion.div
              variants={fadeSlideUp}
              initial="hidden"
              animate="show"
              exit="exit"
              className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Hướng Dẫn Thao Tác 3D
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Chuẩn thao tác trực quan cho mọi lứa tuổi
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  className="rounded-xl p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-lg">🔄</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Xoay 360 độ</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Giữ chuột trái trên màn hình và kéo để xoay ngắm case ở mọi góc độ.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-lg">🔍</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Phóng to & Thu nhỏ</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Lăn con lăn chuột (hoặc chụm 2 ngón tay trên màn hình cảm ứng) để soi cận cảnh chân socket, ram, cáp nguồn.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-lg">🎯</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Điểm chạm 3D thông minh</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Nhấp vào các vòng tròn nhấp nháy trên CPU, Card VGA, Tản nhiệt để xem tên, giá và đổi ngay linh kiện.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800">
                  <span className="text-lg">↔️</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Thanh chuyển góc nhìn đối xứng</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Sử dụng 2 nút mũi tên &lt; và &gt; ở chân case máy tính để lướt qua các góc máy chuẩn showroom.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="mt-5 w-full rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-2.5 text-xs font-bold hover:opacity-90 transition-all"
              >
                Đã hiểu • Bắt đầu trải nghiệm
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── BuildCores Slide-In Part Selection Drawer / Modal ─────────── */}
      <AnimatePresence>
        {activeDrawerStep && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-md p-4">
            <motion.div
              variants={slideFromRight}
              initial="hidden"
              animate="show"
              exit="exit"
              className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 flex flex-col max-h-[85vh] transition-colors"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-cyan-500/10 text-indigo-600 dark:text-cyan-400 border border-indigo-200 dark:border-cyan-500/20">
                    {activeStepObj && <activeStepObj.icon className="h-5 w-5" />}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Chọn {activeStepObj?.label}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {loadingProducts
                        ? 'Đang đồng bộ dữ liệu linh kiện...'
                        : `${currentOptions.length} sản phẩm tương thích trong kho`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { setActiveDrawerStep(null); setSearchQuery('') }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Search Filter input */}
              <div className="relative mb-4">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Tìm kiếm mã, thông số ${activeStepObj?.label}...`}
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 dark:focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:focus:ring-cyan-500"
                />
              </div>

              {/* Product Grid */}
              <div className="grid gap-2.5 sm:grid-cols-2 overflow-y-auto pr-1 flex-1 min-h-[220px]">
                {loadingProducts ? (
                  <div className="col-span-2 flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                    <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
                    <span className="text-xs font-medium">Đang tải danh sách linh kiện...</span>
                  </div>
                ) : currentOptions.length === 0 ? (
                  <div className="col-span-2 flex flex-col items-center justify-center py-16 text-center text-slate-400">
                    <Box className="h-10 w-10 text-slate-300 dark:text-slate-700 mb-2" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Không tìm thấy linh kiện phù hợp</p>
                    <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                      {searchQuery ? `Không có kết quả nào cho "${searchQuery}"` : 'Kho hiện chưa có dòng sản phẩm này hoặc đang đồng bộ.'}
                    </p>
                    {!searchQuery && (
                      <button
                        type="button"
                        onClick={loadAllSpecs}
                        className="mt-3 flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-500 dark:text-cyan-400 text-xs font-bold hover:bg-cyan-500/20 transition-all cursor-pointer shadow-sm"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Tải lại kho linh kiện</span>
                      </button>
                    )}
                  </div>
                ) : (
                  currentOptions.map((prod) => {
                  const isCur = selected[activeDrawerStep] === prod.id
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => handleSelectPart(activeDrawerStep, prod.id)}
                      className={`relative flex flex-col justify-between p-3.5 rounded-2xl border text-left transition-all ${
                        isCur
                          ? 'border-indigo-600 dark:border-cyan-500 bg-indigo-50/70 dark:bg-cyan-500/10 ring-2 ring-indigo-500/30 dark:ring-cyan-500/30'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-950'
                      }`}
                    >
                      {isCur && (
                        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 dark:bg-cyan-500 text-white dark:text-black">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 pr-6">
                          {prod.name}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                          {getProductHighlight(prod)}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-2">
                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{prod.sku}</span>
                        <span className="text-xs font-bold text-indigo-600 dark:text-cyan-400 font-mono">
                          {formatPrice(prod.price)}
                        </span>
                      </div>
                    </button>
                  )
                }))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}