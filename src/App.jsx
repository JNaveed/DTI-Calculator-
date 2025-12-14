import { useState, useMemo } from 'react'

// Helper: Format number as currency
const formatCurrency = (value) => {
  if (!value || value === '' || isNaN(value)) return ''
  const num = parseFloat(value)
  if (isNaN(num)) return ''
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// Helper: Parse currency string back to number
const parseCurrency = (value) => {
  if (!value) return ''
  return value.replace(/,/g, '').replace(/[^0-9.]/g, '')
}

function App() {
  const [grossMonthlyIncome, setGrossMonthlyIncome] = useState('')
  const [housingPayment, setHousingPayment] = useState('')
  const [otherDebt, setOtherDebt] = useState('')
  const [focusedField, setFocusedField] = useState(null)

  // Calculate Front-End DTI (Housing Ratio)
  const frontEndDTI = useMemo(() => {
    const income = parseFloat(parseCurrency(grossMonthlyIncome)) || 0
    const housing = parseFloat(parseCurrency(housingPayment)) || 0
    
    if (income <= 0) return null
    
    return (housing / income) * 100
  }, [grossMonthlyIncome, housingPayment])

  // Calculate Back-End DTI (Total DTI Ratio)
  const backEndDTI = useMemo(() => {
    const income = parseFloat(parseCurrency(grossMonthlyIncome)) || 0
    const housing = parseFloat(parseCurrency(housingPayment)) || 0
    const debt = parseFloat(parseCurrency(otherDebt)) || 0
    
    if (income <= 0) return null
    
    return ((housing + debt) / income) * 100
  }, [grossMonthlyIncome, housingPayment, otherDebt])

  // Get Front-End DTI status and message
  const getFrontEndStatus = (ratio) => {
    if (ratio === null) return { status: '', message: '', color: '', bgColor: '', progress: 0 }
    if (ratio < 28) {
      return { 
        status: 'Healthy',
        message: 'Strong approval likelihood — most lenders will accept this ratio.',
        color: 'text-slate-700',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        progress: Math.min((ratio / 28) * 100, 100)
      }
    } else if (ratio < 36) {
      return { 
        status: 'Caution',
        message: 'Approval is possible but you may face stricter requirements or higher rates.',
        color: 'text-slate-700',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        progress: Math.min(((ratio - 28) / 8) * 100 + 100, 100)
      }
    } else {
      return { 
        status: 'High Risk',
        message: 'Low approval likelihood with traditional lenders. Consider improving your ratio first.',
        color: 'text-slate-700',
        bgColor: 'bg-rose-50',
        borderColor: 'border-rose-200',
        progress: 100
      }
    }
  }

  // Get Back-End DTI status and message
  const getBackEndStatus = (ratio) => {
    if (ratio === null) return { status: '', message: '', color: '', bgColor: '', progress: 0 }
    if (ratio < 36) {
      return { 
        status: 'Healthy',
        message: 'Strong approval likelihood — this ratio meets most lender requirements.',
        color: 'text-slate-700',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        progress: Math.min((ratio / 36) * 100, 100)
      }
    } else if (ratio < 43) {
      return { 
        status: 'Caution',
        message: 'Approval possible with some lenders, but you may have limited options.',
        color: 'text-slate-700',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        progress: Math.min(((ratio - 36) / 7) * 100 + 100, 100)
      }
    } else {
      return { 
        status: 'High Risk',
        message: 'Very low approval likelihood. Most lenders will require a lower DTI ratio.',
        color: 'text-slate-700',
        bgColor: 'bg-rose-50',
        borderColor: 'border-rose-200',
        progress: 100
      }
    }
  }

  const frontEndStatus = getFrontEndStatus(frontEndDTI)
  const backEndStatus = getBackEndStatus(backEndDTI)

  // Handle input changes
  const handleIncomeChange = (e) => {
    const value = e.target.value.replace(/,/g, '')
    if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
      setGrossMonthlyIncome(value)
    }
  }

  const handleHousingChange = (e) => {
    const value = e.target.value.replace(/,/g, '')
    if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
      setHousingPayment(value)
    }
  }

  const handleDebtChange = (e) => {
    const value = e.target.value.replace(/,/g, '')
    if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
      setOtherDebt(value)
    }
  }

  // Format on blur
  const handleIncomeBlur = () => {
    setFocusedField(null)
    if (grossMonthlyIncome) {
      const num = parseFloat(parseCurrency(grossMonthlyIncome))
      if (!isNaN(num)) {
        setGrossMonthlyIncome(formatCurrency(num.toString()))
      }
    }
  }

  const handleHousingBlur = () => {
    setFocusedField(null)
    if (housingPayment) {
      const num = parseFloat(parseCurrency(housingPayment))
      if (!isNaN(num)) {
        setHousingPayment(formatCurrency(num.toString()))
      }
    }
  }

  const handleDebtBlur = () => {
    setFocusedField(null)
    if (otherDebt) {
      const num = parseFloat(parseCurrency(otherDebt))
      if (!isNaN(num)) {
        setOtherDebt(formatCurrency(num.toString()))
      }
    }
  }

  // Get display value (formatted if not focused, raw if focused)
  const getDisplayValue = (value, fieldName) => {
    if (focusedField === fieldName) {
      return parseCurrency(value)
    }
    if (value && !value.includes(',')) {
      const num = parseFloat(value)
      if (!isNaN(num)) {
        return formatCurrency(num.toString())
      }
    }
    return value
  }

  // Result Card Component - Financial Insight Style
  const ResultCard = ({ title, ratio, statusInfo, targetThreshold, subtitle }) => {
    if (ratio === null) return null
    
    const statusIcon = statusInfo.status === 'Healthy' ? (
      <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ) : statusInfo.status === 'Caution' ? (
      <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ) : (
      <svg className="w-6 h-6 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
    
    return (
      <div className={`${statusInfo.bgColor} rounded-xl p-6 md:p-7 border ${statusInfo.borderColor} transition-all duration-300 shadow-sm`}>
        <div className="flex items-start gap-4 mb-5">
          <div className="flex-shrink-0 mt-0.5">
            {statusIcon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-0.5">{title}</h3>
                {subtitle && <p className="text-sm text-slate-600 leading-relaxed">{subtitle}</p>}
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                statusInfo.status === 'Healthy' ? 'bg-emerald-100 text-emerald-800' :
                statusInfo.status === 'Caution' ? 'bg-amber-100 text-amber-800' :
                'bg-rose-100 text-rose-800'
              }`}>
                {statusInfo.status}
              </span>
            </div>
            
            <div className="mb-5">
              <div className="text-4xl md:text-5xl font-bold text-slate-900 mb-3 tracking-tight">
                {ratio.toFixed(1)}%
              </div>
              
              {/* Visual Confidence Meter */}
              <div className="space-y-2">
                <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-3 rounded-full transition-all duration-700 ease-out ${
                      statusInfo.status === 'Healthy' ? 'bg-emerald-500' :
                      statusInfo.status === 'Caution' ? 'bg-amber-500' :
                      'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(statusInfo.progress, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-slate-500 font-medium">Target: under {targetThreshold}% for strong approval odds</p>
              </div>
            </div>
            
            {/* One-sentence insight */}
            <div className={`pt-4 border-t border-slate-200`}>
              <p className={`text-sm leading-relaxed font-medium ${statusInfo.color}`}>
                {statusInfo.message}
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 md:py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header Section - SEO Optimized */}
        <header className="text-center mb-10 md:mb-12">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold text-slate-900 mb-4 leading-tight">
            Debt-to-Income (DTI) Calculator — Instantly See If You Qualify for a Mortgage
          </h1>
          <p className="text-lg md:text-xl text-slate-600 mb-6 leading-relaxed max-w-2xl mx-auto">
            Understand how lenders evaluate your income and debt before you apply — and avoid costly surprises.
          </p>
          
          {/* Reassurance Badges */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Private & secure — no data stored</span>
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Instant results</span>
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <span>No signup required</span>
            </span>
          </div>
        </header>

        {/* Input Section - Step-by-step Flow */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8 mb-8">
          <div className="space-y-8">
            {/* Income Input */}
            <div>
              <label htmlFor="income" className="block text-base font-semibold text-slate-900 mb-2.5">
                1. Monthly Income
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 text-lg font-medium">$</span>
                <input
                  type="text"
                  id="income"
                  value={getDisplayValue(grossMonthlyIncome, 'income')}
                  onChange={handleIncomeChange}
                  onFocus={() => setFocusedField('income')}
                  onBlur={handleIncomeBlur}
                  placeholder="5,000.00"
                  className="w-full pl-9 pr-4 py-3.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg text-slate-900 transition-all bg-slate-50 focus:bg-white"
                  aria-describedby="income-help"
                />
              </div>
              <p id="income-help" className="mt-2 text-sm text-slate-600 leading-relaxed">
                Your total income before taxes
              </p>
            </div>

            {/* Housing Payment Input */}
            <div>
              <label htmlFor="housing" className="block text-base font-semibold text-slate-900 mb-2.5">
                2. Monthly Housing Payment <span className="text-slate-500 font-normal text-sm">(PITI)</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 text-lg font-medium">$</span>
                <input
                  type="text"
                  id="housing"
                  value={getDisplayValue(housingPayment, 'housing')}
                  onChange={handleHousingChange}
                  onFocus={() => setFocusedField('housing')}
                  onBlur={handleHousingBlur}
                  placeholder="1,400.00"
                  className="w-full pl-9 pr-4 py-3.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg text-slate-900 transition-all bg-slate-50 focus:bg-white"
                  aria-describedby="housing-help"
                />
              </div>
              <p id="housing-help" className="mt-2 text-sm text-slate-600 leading-relaxed">
                Includes principal, interest, property taxes, and insurance
              </p>
            </div>

            {/* Other Debt Input */}
            <div>
              <label htmlFor="debt" className="block text-base font-semibold text-slate-900 mb-2.5">
                3. Other Monthly Debt Payments
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 text-lg font-medium">$</span>
                <input
                  type="text"
                  id="debt"
                  value={getDisplayValue(otherDebt, 'debt')}
                  onChange={handleDebtChange}
                  onFocus={() => setFocusedField('debt')}
                  onBlur={handleDebtBlur}
                  placeholder="500.00"
                  className="w-full pl-9 pr-4 py-3.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg text-slate-900 transition-all bg-slate-50 focus:bg-white"
                  aria-describedby="debt-help"
                />
              </div>
              <p id="debt-help" className="mt-2 text-sm text-slate-600 leading-relaxed">
                Credit cards, car loans, student loans, and other monthly payments. Don't include utilities or groceries.
              </p>
            </div>
          </div>
        </div>

        {/* Results Section - Financial Insights */}
        {(frontEndDTI !== null || backEndDTI !== null) && (
          <div className="space-y-5 mb-8">
            <div className="text-center md:text-left">
              <h2 className="text-2xl md:text-3xl font-semibold text-slate-900 mb-2">Your Mortgage Qualification Results</h2>
              <p className="text-slate-600">See how lenders evaluate your debt-to-income ratio</p>
            </div>
            
            <div className="space-y-5">
              <ResultCard 
                title="Front-End DTI (Housing Ratio)"
                ratio={frontEndDTI}
                statusInfo={frontEndStatus}
                targetThreshold={28}
                subtitle="Your monthly housing payment as a percentage of income"
              />
              <ResultCard 
                title="Back-End DTI (Total Debt Ratio)"
                ratio={backEndDTI}
                statusInfo={backEndStatus}
                targetThreshold={36}
                subtitle="All monthly debt payments as a percentage of income"
              />
            </div>
          </div>
        )}

        {/* Information Disclosure - SEO Optimized Content */}
        <details className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <summary className="p-6 md:p-8 cursor-pointer list-none hover:bg-slate-50 transition-colors">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Understanding Debt-to-Income Ratios for Mortgage Approval</h3>
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </summary>
          <div className="px-6 md:px-8 pb-6 md:pb-8 pt-0 space-y-6 text-slate-700">
            <div className="pt-4 border-t border-slate-200">
              <h4 className="font-semibold text-slate-900 mb-2.5 text-base">What Is a Debt-to-Income Ratio?</h4>
              <p className="text-sm leading-relaxed">
                A debt-to-income (DTI) ratio is how lenders measure your ability to handle monthly mortgage payments. They divide your total monthly debt payments by your gross monthly income to determine if you can afford a new loan. This is one of the most important factors in mortgage approval decisions.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-slate-900 mb-2.5 text-base">What Is a Good Debt-to-Income Ratio for a Mortgage?</h4>
              <p className="text-sm leading-relaxed mb-3">
                Most lenders prefer a front-end DTI (housing ratio) under 28% and a back-end DTI (total debt ratio) under 36%. These ratios signal to lenders that you have enough income left after paying debts to handle a mortgage payment comfortably. Some lenders may accept ratios up to 43% or higher, but you'll typically face stricter requirements and potentially higher interest rates.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-slate-900 mb-2.5 text-base">Front-End vs Back-End DTI</h4>
              <div className="text-sm leading-relaxed space-y-3">
                <div>
                  <strong className="text-slate-900">Front-End DTI (Housing Ratio):</strong>
                  <span className="ml-1.5">This measures only your proposed monthly housing payment (principal, interest, taxes, and insurance) against your gross monthly income. Lenders use this to see if you can afford the house payment itself.</span>
                </div>
                <div>
                  <strong className="text-slate-900">Back-End DTI (Total Debt Ratio):</strong>
                  <span className="ml-1.5">This includes all your monthly debt obligations — housing payment plus credit cards, car loans, student loans, and other recurring debts. This gives lenders the full picture of your financial obligations.</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-slate-900 mb-2.5 text-base">Why Mortgage Applications Get Denied</h4>
              <p className="text-sm leading-relaxed">
                A high DTI ratio is one of the most common reasons mortgage applications get denied. When your debt payments consume too much of your income, lenders worry you won't be able to make mortgage payments if your income decreases or expenses increase. Other factors like credit score, employment history, and down payment also matter, but DTI ratio is often the deciding factor.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-slate-900 mb-2.5 text-base">Can I Get a Mortgage with a High DTI Ratio?</h4>
              <p className="text-sm leading-relaxed">
                Yes, but it's more challenging. Some government-backed loans (FHA, VA, USDA) may accept DTI ratios up to 50% in certain cases. You may also qualify with a larger down payment, higher credit score, or proof of additional income. However, improving your DTI ratio before applying typically results in better rates, more lender options, and stronger approval odds.
              </p>
            </div>
          </div>
        </details>
      </div>
    </div>
  )
}

export default App

