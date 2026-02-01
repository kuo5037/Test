
import React, { useState } from 'react';
import { Search, TrendingUp, AlertCircle, ExternalLink, Filter, BarChart3, Loader2, Landmark, LayoutGrid, Coins, Cpu } from 'lucide-react';
import { fetchStockData } from './services/geminiService';
import { SearchResult, StockInfo } from './types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

const App: React.FC = () => {
  const [minPE, setMinPE] = useState<number>(0);
  const [maxPE, setMaxPE] = useState<number>(15);
  const [marketCap, setMarketCap] = useState<string>('all');
  const [industry, setIndustry] = useState<string>('all');
  const [minYield, setMinYield] = useState<number>(0);
  
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (minPE >= maxPE) {
      setError("最低本益比必須小於最高本益比");
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStockData({
        minPE,
        maxPE,
        marketCap,
        industry,
        minYield
      });
      setResults(data);
    } catch (err) {
      setError("獲取數據時發生錯誤，請稍後再試。");
    } finally {
      setLoading(false);
    }
  };

  const getPEColor = (pe: number) => {
    if (pe < 10) return "#10b981"; 
    if (pe < 20) return "#3b82f6"; 
    return "#f59e0b"; 
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-8 h-8 text-blue-600" />
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              台股策略分析大師
            </h1>
          </div>
          <div className="text-sm font-medium text-slate-500 hidden sm:block">
            進階條件篩選 • AI 即時建議
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                <Filter className="w-3.5 h-3.5 mr-1" />
                本益比 (P/E)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={minPE}
                  onChange={(e) => setMinPE(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  placeholder="Min"
                />
                <span className="text-slate-400">~</span>
                <input
                  type="number"
                  value={maxPE}
                  onChange={(e) => setMaxPE(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  placeholder="Max"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                <Landmark className="w-3.5 h-3.5 mr-1" />
                市值規模
              </label>
              <select 
                value={marketCap}
                onChange={(e) => setMarketCap(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm appearance-none"
              >
                <option value="all">不限規模</option>
                <option value="大型股 (市值 > 1000億)">大型股 (&gt;1000億)</option>
                <option value="中型股 (市值 100-1000億)">中型股 (100-1000億)</option>
                <option value="小型股 (市值 < 100億)">小型股 (&lt;100億)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                <LayoutGrid className="w-3.5 h-3.5 mr-1" />
                產業類別
              </label>
              <select 
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm appearance-none"
              >
                <option value="all">不限產業</option>
                <option value="半導體與電子零組件">半導體/電子</option>
                <option value="金融保險">金融保險</option>
                <option value="傳統產業 (製造、傳產)">傳統產業</option>
                <option value="航運與生技">航運/生技</option>
                <option value="綠能與數位轉型">綠能/數位</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
                <Coins className="w-3.5 h-3.5 mr-1" />
                股息殖利率
              </label>
              <select 
                value={minYield}
                onChange={(e) => setMinYield(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm appearance-none"
              >
                <option value={0}>不限殖利率</option>
                <option value={3}>大於 3%</option>
                <option value={5}>大於 5% (高股息)</option>
                <option value={7}>大於 7% (超高股息)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleSearch}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-100 transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>分析師運算中...</span>
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                <span>進行進階策略篩選</span>
              </>
            )}
          </button>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-center">
              <AlertCircle className="w-4 h-4 mr-2" />
              {error}
            </div>
          )}
        </div>

        {results ? (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold mb-6 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                  篩選結果分布 (P/E 與 殖利率)
                </h3>
                <div className="h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={results.stocks}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} />
                      <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" />
                      <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
                      <Tooltip 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                      />
                      <Legend verticalAlign="top" height={36}/>
                      <Bar yAxisId="left" dataKey="peRatio" name="本益比">
                        {results.stocks.map((entry, index) => (
                          <Cell key={`cell-pe-${index}`} fill={getPEColor(entry.peRatio)} />
                        ))}
                      </Bar>
                      <Bar yAxisId="right" dataKey="dividendYield" name="殖利率 (%)" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-600 to-blue-800 p-6 rounded-2xl shadow-xl text-white flex flex-col">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold">專業投資評論</h3>
                </div>
                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-md border border-white/20 flex-1 overflow-y-auto max-h-[400px]">
                  <p className="text-sm leading-relaxed mb-6 text-indigo-50 font-medium">
                    {results.insight.summary}
                  </p>
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-widest text-indigo-200 mb-3 flex items-center">
                        <Coins className="w-3.5 h-3.5 mr-2" />
                        操作建議
                      </h4>
                      <ul className="space-y-3">
                        {results.insight.recommendations.map((rec, i) => (
                          <li key={i} className="text-sm flex items-start group">
                            <span className="mr-3 text-emerald-400 font-bold">▶</span> 
                            <span className="text-white/90 group-hover:text-white transition-colors">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                  <h3 className="font-bold text-slate-800">進階策略篩選結果</h3>
                </div>
                <div className="flex space-x-2">
                  <span className="text-xs font-bold px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-100">
                    共 {results.stocks.length} 筆
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/80 text-slate-500 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                      <th className="px-6 py-4">標的名稱</th>
                      <th className="px-6 py-4">產業類別</th>
                      <th className="px-6 py-4">市值規模</th>
                      <th className="px-6 py-4">目前股價</th>
                      <th className="px-6 py-4">本益比</th>
                      <th className="px-6 py-4">殖利率</th>
                      <th className="px-6 py-4">AI 亮點點評</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {results.stocks.map((stock) => (
                      <tr key={stock.symbol} className="hover:bg-slate-50/80 transition-all cursor-default">
                        <td className="px-6 py-5">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900">{stock.name}</span>
                            <span className="text-xs font-mono text-slate-400">{stock.symbol}.TW</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">{stock.industry}</span>
                        </td>
                        <td className="px-6 py-5 text-sm text-slate-600">{stock.marketCap}</td>
                        <td className="px-6 py-5 text-sm font-bold text-slate-800">NT$ {stock.price.toLocaleString()}</td>
                        <td className="px-6 py-5">
                          <span className={`text-xs font-black px-2.5 py-1 rounded-full ${
                            stock.peRatio < 12 ? 'bg-emerald-100 text-emerald-700' : 
                            stock.peRatio < 20 ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {stock.peRatio.toFixed(2)}x
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`text-xs font-black px-2.5 py-1 rounded-full ${stock.dividendYield >= 5 ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                            {stock.dividendYield.toFixed(2)}%
                          </span>
                        </td>
                        <td className="px-6 py-5 max-w-xs text-xs text-slate-500 leading-relaxed italic">
                          "{stock.description}"
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-red-50/50 border border-red-100 p-6 rounded-2xl">
                <h4 className="text-red-800 font-bold mb-4 flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2" />
                  風險提醒
                </h4>
                <div className="space-y-3 text-sm text-red-700">
                  {results.insight.risks.map((risk, i) => (
                    <div key={i} className="flex items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 mr-3 shrink-0"></div>
                      <p>{risk}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 p-6 rounded-2xl text-slate-300">
                <h4 className="text-white font-bold mb-4 flex items-center">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  資料來源
                </h4>
                <div className="grid grid-cols-1 gap-3">
                  {results.sources.map((source, i) => (
                    <a
                      key={i}
                      href={source.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5"
                    >
                      <div className="flex-1 overflow-hidden">
                        <p className="text-xs font-bold text-white truncate">{source.title}</p>
                        <p className="text-[10px] text-slate-500 truncate">{source.uri}</p>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 ml-3 opacity-0 group-hover:opacity-100" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 bg-white rounded-3xl border border-dashed border-slate-300">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-25"></div>
              <div className="relative w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center">
                <Cpu className="w-10 h-10 text-blue-500" />
              </div>
            </div>
            <h2 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">啟動智能策略篩選</h2>
            <p className="text-slate-500 max-w-lg text-center leading-relaxed font-medium px-4">
              請在上方設定您的投資偏好：選擇 P/E 區間、指定市值、鎖定特定產業或要求的殖利率水準。
            </p>
          </div>
        )}
      </main>

      <footer className="mt-12 text-center text-slate-400 text-[10px] px-4 font-medium uppercase tracking-widest pb-8">
        <p>© 2024 台股策略分析大師 • 智慧投資輔助系統 • 投資均有風險，數據僅供參考</p>
      </footer>
    </div>
  );
};

export default App;
