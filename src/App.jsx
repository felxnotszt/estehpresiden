import React, { useState, useMemo, useEffect } from 'react';

// ==========================================
// DATA MENU ES TEH PRESIDEN
// ==========================================
const MENU_ITEMS = [
  { id: 'et-01', name: 'Es Teh Presiden Original', price: 6000, category: 'Original', description: 'Teh melati pilihan dengan manisnya gula asli yang pas.', color: 'from-amber-700 to-amber-900' },
  { id: 'et-02', name: 'Es Teh Solo Kraton', price: 8000, category: 'Original', description: 'Teh racikan khas Solo yang pekat, sepet, legi, lan kenthel (nasgitel).', color: 'from-yellow-800 to-amber-950' },
  { id: 'et-03', name: 'Es Teh Melati Istana', price: 7000, category: 'Melati', description: 'Teh wangi melati premium yang menyegarkan hari Anda.', color: 'from-emerald-800 to-emerald-950' },
  { id: 'et-04', name: 'Es Teh Kampul (Lemon Jawa)', price: 9000, category: 'Buah', description: 'Teh tradisional dengan irisan jeruk nipis/lemon segar.', color: 'from-yellow-600 to-amber-800' },
  { id: 'et-05', name: 'Es Teh Susu Wakil Rakyat', price: 10000, category: 'Susu', description: 'Perpaduan teh hitam pekat dengan susu kental manis yang gurih.', color: 'from-amber-600 to-orange-700' },
  { id: 'et-06', name: 'Es Teh Lychee Monarki', price: 12000, category: 'Buah', description: 'Teh rasa leci dengan buah leci asli yang manis and segar.', color: 'from-pink-700 to-red-900' },
  { id: 'et-07', name: 'Es Teh Lemon Konstitusi', price: 10000, category: 'Buah', description: 'Kombinasi teh melati dengan ekstrak lemon segar berenergi.', color: 'from-yellow-500 to-amber-700' },
  { id: 'et-08', name: 'Es Teh Macchiato Kabinet', price: 13000, category: 'Susu', description: 'Teh wangi dengan lapisan foam susu gurih lembut di atasnya.', color: 'from-yellow-700 to-orange-950' },
];

// ==========================================
// GENERATOR DATA TRANSAKSI SIMULASI
// ==========================================
const generateMockSales = () => {
  const sales = [];
  const now = new Date();
  
  // Data Hari Ini
  const todayMenuDist = [
    { id: 'et-01', qty: 15 }, { id: 'et-02', qty: 12 }, { id: 'et-04', qty: 8 }, 
    { id: 'et-05', qty: 10 }, { id: 'et-06', qty: 5 }
  ];
  todayMenuDist.forEach(item => {
    const menu = MENU_ITEMS.find(m => m.id === item.id);
    for(let i=0; i < item.qty; i++) {
      sales.push({
        id: `TX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), Math.floor(Math.random() * 8) + 10, Math.floor(Math.random() * 60)).toISOString(),
        items: [{ ...menu, quantity: 1, sugar: 'Normal Sugar' }],
        total: menu.price,
        paymentMethod: Math.random() > 0.4 ? 'QRIS' : 'Cash',
        cashPaid: menu.price,
        change: 0
      });
    }
  });

  // Data Mingguan (7 Hari Terakhir)
  for (let d = 1; d <= 7; d++) {
    const date = new Date();
    date.setDate(now.getDate() - d);
    const numSales = Math.floor(Math.random() * 10) + 10;
    for(let i=0; i < numSales; i++) {
      const menu = MENU_ITEMS[Math.floor(Math.random() * MENU_ITEMS.length)];
      sales.push({
        id: `TX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        timestamp: date.toISOString(),
        items: [{ ...menu, quantity: 1, sugar: 'Normal Sugar' }],
        total: menu.price,
        paymentMethod: Math.random() > 0.5 ? 'QRIS' : 'Cash',
        cashPaid: menu.price,
        change: 0
      });
    }
  }

  // Data Bulanan/Tahunan (120 hari ke belakang)
  for (let d = 8; d <= 120; d++) {
    const date = new Date();
    date.setDate(now.getDate() - d);
    const numSales = Math.floor(Math.random() * 6) + 3;
    for(let i=0; i < numSales; i++) {
      const menu = MENU_ITEMS[Math.floor(Math.random() * MENU_ITEMS.length)];
      sales.push({
        id: `TX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        timestamp: date.toISOString(),
        items: [{ ...menu, quantity: 1, sugar: 'Normal Sugar' }],
        total: menu.price,
        paymentMethod: Math.random() > 0.5 ? 'QRIS' : 'Cash',
        cashPaid: menu.price,
        change: 0
      });
    }
  }

  return sales;
};

export default function App() {
  // State manajemen utama
  const [view, setView] = useState('menu'); // 'menu', 'cart', 'payment', 'receipt', 'report'
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [paymentMethod, setPaymentMethod] = useState('Cash'); 
  const [cashInput, setCashInput] = useState('');
  const [qrisState, setQrisState] = useState('pending'); 
  const [currentOrder, setCurrentOrder] = useState(null);

  // Mengambil sales history dari localStorage jika ada, jika tidak, pakai mock data.
  const [salesHistory, setSalesHistory] = useState(() => {
    const saved = localStorage.getItem('esteh_presiden_sales_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Gagal memuat database lokal, membuat data baru.", e);
      }
    }
    const initialMock = generateMockSales();
    localStorage.setItem('esteh_presiden_sales_history', JSON.stringify(initialMock));
    return initialMock;
  });
  
  // Laporan & Tanggal filter
  const [reportPeriod, setReportPeriod] = useState('harian'); 
  const [customStartDate, setCustomStartDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  });
  const [customEndDate, setCustomEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Menyimpan setiap ada perubahan di riwayat penjualan secara otomatis (Offline Persistence)
  useEffect(() => {
    localStorage.setItem('esteh_presiden_sales_history', JSON.stringify(salesHistory));
  }, [salesHistory]);

  const categories = ['Semua', 'Original', 'Melati', 'Buah', 'Susu'];

  // 1. Tambah pesanan ke keranjang
  const handleAddToCart = (item) => {
    setCart(prevCart => {
      const existingIndex = prevCart.findIndex(cartItem => cartItem.id === item.id && cartItem.sugar === 'Normal Sugar');
      if (existingIndex > -1) {
        const updatedCart = [...prevCart];
        // Membuat salinan objek baru secara utuh untuk menghindari mutasi langsung (Aman dari StrictMode)
        updatedCart[existingIndex] = { 
          ...updatedCart[existingIndex], 
          quantity: updatedCart[existingIndex].quantity + 1 
        };
        return updatedCart;
      } else {
        return [...prevCart, { ...item, quantity: 1, sugar: 'Normal Sugar' }];
      }
    });
  };

  // 2. Kurangi atau hapus pesanan di halaman utama
  const handleRemoveOneFromCart = (item) => {
    setCart(prevCart => {
      const existingIndex = prevCart.findIndex(cartItem => cartItem.id === item.id && cartItem.sugar === 'Normal Sugar');
      if (existingIndex > -1) {
        const updatedCart = [...prevCart];
        if (updatedCart[existingIndex].quantity > 1) {
          // Membuat salinan objek baru untuk mengurangi jumlah secara murni
          updatedCart[existingIndex] = {
            ...updatedCart[existingIndex],
            quantity: updatedCart[existingIndex].quantity - 1
          };
          return updatedCart;
        } else {
          return updatedCart.filter((_, idx) => idx !== existingIndex);
        }
      }
      return prevCart;
    });
  };

  // 3. Edit jumlah di halaman keranjang
  const updateQuantity = (index, delta) => {
    setCart(prevCart => {
      const newQty = prevCart[index].quantity + delta;
      if (newQty <= 0) {
        return prevCart.filter((_, idx) => idx !== index);
      } else {
        const updatedCart = [...prevCart];
        // Membuat salinan objek baru untuk mengubah kuantitas di keranjang secara murni
        updatedCart[index] = {
          ...updatedCart[index],
          quantity: newQty
        };
        return updatedCart;
      }
    });
  };

  // 4. Ubah takaran gula
  const updateSugarLevel = (index, sugarLevel) => {
    setCart(prevCart => {
      const updatedCart = [...prevCart];
      // Membuat salinan objek baru untuk mengubah tingkat kemanisan secara murni
      updatedCart[index] = {
        ...updatedCart[index],
        sugar: sugarLevel
      };
      return updatedCart;
    });
  };

  const totalBill = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  const totalQuantity = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const filteredMenu = useMemo(() => {
    return MENU_ITEMS.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const itemQuantitiesInCart = useMemo(() => {
    const counts = {};
    cart.forEach(item => {
      if (item.sugar === 'Normal Sugar') {
        counts[item.id] = (counts[item.id] || 0) + item.quantity;
      }
    });
    return counts;
  }, [cart]);

  const handleQuickCash = (amount) => {
    if (amount === 'pas') {
      setCashInput(totalBill.toString());
    } else {
      const currentCash = parseInt(cashInput) || 0;
      setCashInput((currentCash + amount).toString());
    }
  };

  // Timer QRIS
  useEffect(() => {
    let timer;
    if (paymentMethod === 'QRIS' && qrisState === 'scanning') {
      timer = setTimeout(() => {
        setQrisState('success');
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [paymentMethod, qrisState]);

  // Selesaikan Transaksi & Simpan Database
  const handleSubmitPayment = () => {
    let cashPaid = 0;
    let change = 0;

    if (paymentMethod === 'Cash') {
      cashPaid = parseInt(cashInput) || 0;
      if (cashPaid < totalBill) {
        alert("Pembayaran kurang! Harap periksa uang tunai yang diinput.");
        return;
      }
      change = cashPaid - totalBill;
    } else {
      if (qrisState !== 'success') {
        alert("Harap tunggu atau simulasikan pembayaran QRIS berhasil terlebih dahulu.");
        return;
      }
      cashPaid = totalBill;
    }

    const newOrder = {
      id: `TX-${Math.floor(100000 + Math.random() * 900000)}`,
      timestamp: new Date().toISOString(),
      items: [...cart],
      total: totalBill,
      paymentMethod,
      cashPaid,
      change
    };

    setCurrentOrder(newOrder);
    setSalesHistory(prev => [newOrder, ...prev]);
    setView('receipt');
  };

  const handleCompleteOrder = () => {
    setCart([]);
    setCashInput('');
    setQrisState('pending');
    setView('menu');
  };

  // ==========================================
  // KALKULASI LAPORAN
  // ==========================================
  const reportData = useMemo(() => {
    const now = new Date();
    let filteredSales = [];

    if (reportPeriod === 'harian') {
      filteredSales = salesHistory.filter(tx => {
        const txDate = new Date(tx.timestamp);
        return txDate.getDate() === now.getDate() &&
               txDate.getMonth() === now.getMonth() &&
               txDate.getFullYear() === now.getFullYear();
      });
    } else if (reportPeriod === 'mingguan') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(now.getDate() - 7);
      filteredSales = salesHistory.filter(tx => new Date(tx.timestamp) >= oneWeekAgo);
    } else if (reportPeriod === 'bulanan') {
      const oneMonthAgo = new Date();
      oneMonthAgo.setDate(now.getDate() - 30);
      filteredSales = salesHistory.filter(tx => new Date(tx.timestamp) >= oneMonthAgo);
    } else if (reportPeriod === 'kustom') {
      const startDateObj = new Date(customStartDate);
      startDateObj.setHours(0, 0, 0, 0);
      
      const endDateObj = new Date(customEndDate);
      endDateObj.setHours(23, 59, 59, 999);

      filteredSales = salesHistory.filter(tx => {
        const txDate = new Date(tx.timestamp);
        return txDate >= startDateObj && txDate <= endDateObj;
      });
    }

    const totalRevenue = filteredSales.reduce((sum, tx) => sum + tx.total, 0);
    const totalTransactions = filteredSales.length;

    const itemSales = {};
    MENU_ITEMS.forEach(m => {
      itemSales[m.name] = { count: 0, revenue: 0, color: m.color };
    });

    filteredSales.forEach(tx => {
      tx.items.forEach(item => {
        if (itemSales[item.name]) {
          itemSales[item.name].count += item.quantity;
          itemSales[item.name].revenue += item.price * item.quantity;
        } else {
          itemSales[item.name] = { count: item.quantity, revenue: item.price * item.quantity, color: 'from-amber-600 to-amber-800' };
        }
      });
    });

    const sortedItems = Object.keys(itemSales)
      .map(name => ({ name, ...itemSales[name] }))
      .sort((a, b) => b.count - a.count);

    return {
      sales: filteredSales,
      totalRevenue,
      totalTransactions,
      itemsBreakdown: sortedItems
    };
  }, [salesHistory, reportPeriod, customStartDate, customEndDate]);

  // ==========================================
  // FITUR EKSPOR KE EXCEL (CSV FORMAT)
  // ==========================================
  const exportToExcel = () => {
    if (reportData.sales.length === 0) {
      alert("Tidak ada data transaksi untuk diekspor pada rentang waktu ini!");
      return;
    }

    let csvContent = "ID Transaksi;Tanggal;Jam;Nama Menu;Kuantitas;Kemanisan;Total Belanja;Metode Pembayaran;Uang Tunai;Kembalian\n";

    reportData.sales.forEach(tx => {
      const dateObj = new Date(tx.timestamp);
      const formattedDate = dateObj.toLocaleDateString('id-ID');
      const formattedTime = dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

      tx.items.forEach(item => {
        csvContent += `${tx.id};${formattedDate};${formattedTime};${item.name};${item.quantity};${item.sugar};${tx.total};${tx.paymentMethod};${tx.cashPaid};${tx.change}\n`;
      });
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    
    const fileName = `Laporan_Penjualan_Es_Teh_Presiden_${reportPeriod}_${new Date().toISOString().split('T')[0]}.csv`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetLocalDatabase = () => {
    if (confirm("⚠️ PERINGATAN: Apakah Anda yakin ingin menghapus SEMUA data transaksi di perangkat ini? Data yang sudah dihapus tidak bisa dikembalikan.")) {
      localStorage.removeItem('esteh_presiden_sales_history');
      setSalesHistory(generateMockSales());
      alert("Database penjualan berhasil dikosongkan.");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col justify-between font-sans text-neutral-800 antialiased">
      
      <div className="w-full max-w-md mx-auto bg-white flex flex-col flex-grow shadow-2xl relative overflow-hidden min-h-screen pb-16">
        
        {/* HEADER */}
        <header className="bg-amber-800 text-amber-50 px-4 py-3 shadow-md sticky top-0 z-40">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-amber-50 text-amber-800 rounded-full flex items-center justify-center font-black border-2 border-amber-400">
                👑
              </div>
              <div>
                <h1 className="font-extrabold text-lg leading-tight uppercase tracking-wider">Es Teh Presiden</h1>
                <p className="text-[10px] text-amber-200">Segarnya Pemimpin, Harga Rakyat</p>
              </div>
            </div>
            {view !== 'report' && view !== 'receipt' && (
              <button 
                onClick={() => setView('cart')} 
                className="relative p-2 bg-amber-700 hover:bg-amber-600 rounded-full transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {totalQuantity > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                    {totalQuantity}
                  </span>
                )}
              </button>
            )}
          </div>
        </header>

        {/* MAIN BODY AREA */}
        <main className="flex-grow overflow-y-auto px-4 py-4">

          {/* VIEW 1: MENU */}
          {view === 'menu' && (
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari es teh favoritmu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-2.5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-neutral-400 hover:text-neutral-600">
                    ✕
                  </button>
                )}
              </div>

              <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-hide">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                      selectedCategory === cat
                        ? 'bg-amber-800 text-white shadow-sm'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3">
                {filteredMenu.length > 0 ? (
                  filteredMenu.map((item) => {
                    const quantityInCart = itemQuantitiesInCart[item.id] || 0;
                    return (
                      <div key={item.id} className="bg-white border border-neutral-200 rounded-2xl p-3 flex shadow-sm hover:shadow-md transition-shadow">
                        <div className={`w-20 h-20 bg-gradient-to-tr ${item.color} rounded-xl flex flex-col justify-end items-center p-1.5 text-white flex-shrink-0 relative overflow-hidden`}>
                          <span className="text-3xl">🥤</span>
                          <span className="text-[9px] font-bold tracking-widest opacity-80 uppercase">PRESIDEN</span>
                          {quantityInCart > 0 && (
                            <div className="absolute top-1 right-1 bg-amber-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow">
                              {quantityInCart}
                            </div>
                          )}
                        </div>

                        <div className="ml-3 flex flex-col justify-between flex-grow">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wide bg-amber-50 px-1.5 py-0.5 rounded">
                              {item.category}
                            </span>
                            <h3 className="font-bold text-neutral-800 text-sm mt-1">{item.name}</h3>
                            <p className="text-xs text-neutral-500 line-clamp-2 mt-0.5 leading-tight">{item.description}</p>
                          </div>
                          
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-100">
                            <span className="font-extrabold text-amber-900 text-sm">
                              Rp {item.price.toLocaleString('id-ID')}
                            </span>

                            <div className="flex items-center space-x-1.5">
                              {quantityInCart > 0 && (
                                <>
                                  <button
                                    onClick={() => handleRemoveOneFromCart(item)}
                                    className="w-7 h-7 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg flex items-center justify-center font-bold hover:bg-amber-100 active:scale-95 transition-all"
                                  >
                                    -
                                  </button>
                                  <span className="font-bold text-sm text-neutral-700 w-4 text-center">
                                    {quantityInCart}
                                  </span>
                                </>
                              )}
                              <button
                                onClick={() => handleAddToCart(item)}
                                className="w-7 h-7 bg-amber-800 text-white rounded-lg flex items-center justify-center font-bold hover:bg-amber-900 active:scale-95 transition-all"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-12 text-neutral-400">
                    <span className="text-4xl block mb-2">🍹</span>
                    <p className="text-sm">Varian es teh tidak ditemukan...</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 2: CART */}
          {view === 'cart' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-neutral-800 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5 text-amber-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  Keranjang Belanja
                </h2>
                <button 
                  onClick={() => setView('menu')} 
                  className="text-xs text-amber-800 font-bold underline hover:text-amber-950"
                >
                  Tambah Menu
                </button>
              </div>

              {cart.length > 0 ? (
                <div className="space-y-3">
                  {cart.map((item, index) => (
                    <div key={`${item.id}-${item.sugar}`} className="bg-white border border-neutral-200 rounded-2xl p-3 shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-neutral-800 text-sm">{item.name}</h3>
                          <p className="text-xs text-neutral-500 mt-0.5">Rp {item.price.toLocaleString('id-ID')} / gelas</p>
                        </div>
                        <span className="font-extrabold text-amber-900 text-sm">
                          Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className="mt-2.5 bg-neutral-50 p-2 rounded-xl flex items-center justify-between">
                        <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Kemanisan:</span>
                        <div className="flex space-x-1">
                          {['Less Sugar', 'Normal Sugar', 'Extra Sugar'].map((lvl) => (
                            <button
                              key={lvl}
                              onClick={() => updateSugarLevel(index, lvl)}
                              className={`px-2 py-1 rounded text-[9px] font-bold transition-all ${
                                item.sugar === lvl
                                  ? 'bg-amber-800 text-white shadow-sm'
                                  : 'bg-neutral-200 text-neutral-600 hover:bg-neutral-300'
                              }`}
                            >
                              {lvl === 'Less Sugar' ? 'Kurang Gula' : lvl === 'Normal Sugar' ? 'Normal' : 'Ekstra Gula'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end items-center space-x-3 mt-3 pt-2 border-t border-neutral-100">
                        <span className="text-xs text-neutral-400">Atur Jumlah:</span>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateQuantity(index, -1)}
                            className="w-6 h-6 bg-amber-50 text-amber-800 border border-amber-200 rounded flex items-center justify-center font-bold hover:bg-amber-100"
                          >
                            -
                          </button>
                          <span className="font-bold text-sm text-neutral-700 w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(index, 1)}
                            className="w-6 h-6 bg-amber-800 text-white rounded flex items-center justify-center font-bold hover:bg-amber-950"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mt-6 space-y-2">
                    <div className="flex justify-between text-xs text-neutral-600">
                      <span>Total Varian Gelas</span>
                      <span>{cart.length} Jenis</span>
                    </div>
                    <div className="flex justify-between text-xs text-neutral-600">
                      <span>Total Kuantitas</span>
                      <span>{totalQuantity} Gelas</span>
                    </div>
                    <div className="border-t border-amber-200 my-2 pt-2 flex justify-between items-center">
                      <span className="font-bold text-neutral-800 text-sm">Total Belanja</span>
                      <span className="font-black text-amber-900 text-lg">
                        Rp {totalBill.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col space-y-2">
                    <button
                      onClick={() => setView('payment')}
                      className="w-full bg-amber-800 hover:bg-amber-900 text-white py-3 rounded-2xl font-bold transition-all shadow-md flex justify-center items-center space-x-2 active:scale-[0.99]"
                    >
                      <span>Lanjut ke Pembayaran</span>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Apakah Anda yakin ingin mengosongkan keranjang?')) setCart([]);
                      }}
                      className="w-full text-center text-xs text-red-500 font-bold hover:underline py-2"
                    >
                      Batal & Reset Keranjang
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16 text-neutral-400 bg-neutral-50 rounded-2xl border border-dashed border-neutral-300">
                  <span className="text-5xl block mb-2">🛒</span>
                  <p className="text-sm font-semibold">Keranjang masih kosong</p>
                  <p className="text-xs text-neutral-400 mt-1">Silakan pilih menu es teh terlebih dahulu di halaman awal.</p>
                  <button
                    onClick={() => setView('menu')}
                    className="mt-4 px-4 py-2 bg-amber-800 text-white rounded-xl text-xs font-bold"
                  >
                    Buka Menu Es Teh
                  </button>
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: PAYMENT */}
          {view === 'payment' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-neutral-100">
                <button onClick={() => setView('cart')} className="p-1 hover:bg-neutral-100 rounded">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </button>
                <h2 className="text-base font-extrabold text-neutral-800">Metode Pembayaran</h2>
              </div>

              <div className="bg-amber-900 text-white rounded-2xl p-4 shadow-sm flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-amber-200 font-bold uppercase tracking-wider">Total Tagihan</p>
                  <h3 className="text-2xl font-black">Rp {totalBill.toLocaleString('id-ID')}</h3>
                </div>
                <div className="text-right">
                  <span className="text-xs bg-amber-800 text-amber-100 px-2 py-1 rounded font-bold">
                    {totalQuantity} Gelas
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Cash')}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center space-y-2 transition-all ${
                    paymentMethod === 'Cash'
                      ? 'border-amber-800 bg-amber-50/50 text-amber-900 font-bold'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <span className="text-3xl">💵</span>
                  <span className="text-xs">Uang Tunai (Cash)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('QRIS');
                    setQrisState('scanning');
                  }}
                  className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center space-y-2 transition-all ${
                    paymentMethod === 'QRIS'
                      ? 'border-amber-800 bg-amber-50/50 text-amber-900 font-bold'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <span className="text-3xl">📱</span>
                  <span className="text-xs">QRIS Dinamis</span>
                </button>
              </div>

              {paymentMethod === 'Cash' && (
                <div className="space-y-4 bg-white p-4 border border-neutral-200 rounded-2xl">
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Input Pembayaran:</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 font-bold text-neutral-400 text-sm">Rp</span>
                      <input
                        type="number"
                        placeholder="Masukkan jumlah..."
                        value={cashInput}
                        onChange={(e) => setCashInput(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold text-neutral-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] text-neutral-400 font-semibold block">Pintas Cepat:</span>
                    <div className="grid grid-cols-4 gap-2">
                      <button onClick={() => handleQuickCash('pas')} className="bg-neutral-100 hover:bg-amber-100 py-1.5 rounded-lg text-xs font-extrabold text-amber-800 border border-neutral-200">
                        Uang Pas
                      </button>
                      <button onClick={() => handleQuickCash(10000)} className="bg-neutral-100 hover:bg-neutral-200 py-1.5 rounded-lg text-xs font-bold text-neutral-700 border border-neutral-200">
                        +10k
                      </button>
                      <button onClick={() => handleQuickCash(20000)} className="bg-neutral-100 hover:bg-neutral-200 py-1.5 rounded-lg text-xs font-bold text-neutral-700 border border-neutral-200">
                        +20k
                      </button>
                      <button onClick={() => handleQuickCash(50000)} className="bg-neutral-100 hover:bg-neutral-200 py-1.5 rounded-lg text-xs font-bold text-neutral-700 border border-neutral-200">
                        +50k
                      </button>
                    </div>
                  </div>

                  {parseInt(cashInput) > 0 && (
                    <div className="border-t border-dashed border-neutral-200 pt-3 flex justify-between items-center">
                      <span className="text-xs font-bold text-neutral-500">Kembalian:</span>
                      <span className={`text-base font-extrabold ${parseInt(cashInput) >= totalBill ? 'text-green-600' : 'text-red-500'}`}>
                        {parseInt(cashInput) >= totalBill
                          ? `Rp ${(parseInt(cashInput) - totalBill).toLocaleString('id-ID')}`
                          : 'Uang Belum Cukup'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {paymentMethod === 'QRIS' && (
                <div className="bg-white p-4 border border-neutral-200 rounded-2xl flex flex-col items-center text-center space-y-4">
                  <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 relative">
                    <svg className="w-48 h-48 mx-auto text-neutral-800" viewBox="0 0 100 100" fill="currentColor">
                      <path d="M0,0 h30 v10 h-20 v20 h-10 z M70,0 h30 v30 h-10 v-20 h-20 z M0,70 h10 v20 h20 v10 h-30 z M90,90 h-20 v10 h30 v-30 h-10 z" />
                      <rect x="15" y="15" width="20" height="20" fill="currentColor" />
                      <rect x="65" y="15" width="20" height="20" fill="currentColor" />
                      <rect x="15" y="65" width="20" height="20" fill="currentColor" />
                      <rect x="40" y="40" width="20" height="20" fill="white" />
                      <text x="50" y="52" fontSize="6" fontWeight="bold" textAnchor="middle" fill="#92400e">TEH</text>
                    </svg>

                    {qrisState === 'scanning' && (
                      <div className="absolute inset-0 bg-neutral-900/80 rounded-xl flex flex-col items-center justify-center text-white p-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mb-2"></div>
                        <p className="text-xs font-bold">Menunggu Pembayaran...</p>
                        <button
                          onClick={() => setQrisState('success')}
                          className="mt-4 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-[10px] font-bold"
                        >
                          Simulasikan Berhasil
                        </button>
                      </div>
                    )}

                    {qrisState === 'success' && (
                      <div className="absolute inset-0 bg-green-600/95 rounded-xl flex flex-col items-center justify-center text-white p-4">
                        <span className="text-4xl mb-2">✅</span>
                        <p className="text-sm font-black">Pembayaran Berhasil!</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmitPayment}
                disabled={paymentMethod === 'Cash' ? (!cashInput || parseInt(cashInput) < totalBill) : qrisState !== 'success'}
                className={`w-full py-3.5 rounded-2xl font-bold flex justify-center items-center space-x-2 shadow-lg transition-all ${
                  paymentMethod === 'Cash' 
                    ? (parseInt(cashInput) >= totalBill ? 'bg-amber-800 hover:bg-amber-900 text-white' : 'bg-neutral-300 text-neutral-500 cursor-not-allowed')
                    : (qrisState === 'success' ? 'bg-amber-800 hover:bg-amber-900 text-white' : 'bg-neutral-300 text-neutral-500 cursor-not-allowed')
                }`}
              >
                <span>Proses Pembayaran</span>
              </button>
            </div>
          )}

          {/* VIEW 4: RECEIPT */}
          {view === 'receipt' && currentOrder && (
            <div className="space-y-4">
              <div className="bg-amber-50 p-6 border border-neutral-300 rounded-3xl relative shadow-md">
                <div className="text-center pb-4 border-b border-dashed border-neutral-300">
                  <span className="text-2xl">👑</span>
                  <h3 className="font-black text-lg uppercase tracking-wider text-neutral-800">Es Teh Presiden</h3>
                  <p className="text-[10px] text-neutral-500 font-medium">ID Transaksi: {currentOrder.id}</p>
                  <p className="text-[10px] text-neutral-400">{new Date(currentOrder.timestamp).toLocaleString('id-ID')}</p>
                </div>

                <div className="py-4 space-y-3 border-b border-dashed border-neutral-300 text-xs">
                  {currentOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-start">
                      <div>
                        <span className="font-bold">{item.name}</span>
                        <div className="text-[10px] text-neutral-500 flex space-x-1">
                          <span>{item.quantity} Gelas</span>
                          <span>•</span>
                          <span>{item.sugar === 'Less Sugar' ? 'Kurang Gula' : item.sugar === 'Normal Sugar' ? 'Normal' : 'Ekstra Gula'}</span>
                        </div>
                      </div>
                      <span className="font-bold">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>

                <div className="py-4 space-y-2 text-xs border-b border-dashed border-neutral-300">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>Rp {currentOrder.total.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Metode</span>
                    <span className="font-semibold">{currentOrder.paymentMethod}</span>
                  </div>
                  {currentOrder.paymentMethod === 'Cash' ? (
                    <>
                      <div className="flex justify-between">
                        <span>Bayar</span>
                        <span>Rp {currentOrder.cashPaid.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between font-bold text-neutral-800">
                        <span>Kembali</span>
                        <span className="text-green-600">Rp {currentOrder.change.toLocaleString('id-ID')}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-green-600 font-bold">
                      <span>Status</span>
                      <span>LUNAS (QRIS)</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => window.print()} className="bg-neutral-100 border py-3 rounded-2xl font-bold text-sm">
                  Cetak Struk
                </button>
                <button onClick={handleCompleteOrder} className="bg-amber-800 text-white py-3 rounded-2xl font-bold text-sm">
                  Transaksi Baru
                </button>
              </div>
            </div>
          )}

          {/* VIEW 5: REPORTS */}
          {view === 'report' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-neutral-800">Rekap & Laporan</h2>
              </div>

              <div className="bg-neutral-100 p-1 rounded-xl grid grid-cols-4 gap-1">
                {['harian', 'mingguan', 'bulanan', 'kustom'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setReportPeriod(p)}
                    className={`py-1.5 rounded-lg text-xs font-bold capitalize ${
                      reportPeriod === p ? 'bg-amber-800 text-white' : 'text-neutral-600'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {reportPeriod === 'kustom' && (
                <div className="bg-amber-50 p-3.5 rounded-2xl space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-500 mb-1">Dari:</label>
                      <input
                        type="date"
                        value={customStartDate}
                        onChange={(e) => setCustomStartDate(e.target.value)}
                        className="w-full px-2 py-1 bg-white border rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-500 mb-1">Sampai:</label>
                      <input
                        type="date"
                        value={customEndDate}
                        onChange={(e) => setCustomEndDate(e.target.value)}
                        className="w-full px-2 py-1 bg-white border rounded text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-amber-50 p-4 border rounded-2xl">
                  <span className="text-[10px] text-neutral-400 block font-bold">Total Pendapatan</span>
                  <span className="text-lg font-black text-amber-950">Rp {reportData.totalRevenue.toLocaleString('id-ID')}</span>
                </div>
                <div className="bg-amber-50 p-4 border rounded-2xl">
                  <span className="text-[10px] text-neutral-400 block font-bold">Transaksi</span>
                  <span className="text-lg font-black text-amber-950">{reportData.totalTransactions} Nota</span>
                </div>
              </div>

              <button onClick={exportToExcel} className="w-full bg-emerald-700 text-white py-3 rounded-2xl font-bold text-sm">
                Ekspor ke Excel (.CSV)
              </button>

              <div className="bg-white p-4 border rounded-2xl space-y-4">
                <h4 className="font-bold text-neutral-700 text-sm">Grafik Varian Terlaris</h4>
                <div className="space-y-3">
                  {reportData.itemsBreakdown.slice(0, 5).map((item, idx) => {
                    const maxCount = reportData.itemsBreakdown[0]?.count || 1;
                    const pct = (item.count / maxCount) * 100;
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{item.name}</span>
                          <span className="font-bold text-amber-950">{item.count} Gelas</span>
                        </div>
                        <div className="w-full h-3 bg-neutral-100 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-800 rounded-full" style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t text-center">
                <button onClick={resetLocalDatabase} className="text-[10px] text-red-500 font-bold hover:underline">
                  Reset Database Perangkat
                </button>
              </div>
            </div>
          )}

        </main>

        {/* BOTTOM NAVIGATION */}
        <nav className="bg-white border-t h-16 fixed bottom-0 inset-x-0 max-w-md mx-auto flex items-center justify-around px-4 z-40">
          <button onClick={() => setView('menu')} className={`flex flex-col items-center w-16 ${view === 'menu' ? 'text-amber-800 font-extrabold' : 'text-neutral-400'}`}>
            <span className="text-xl">🏠</span>
            <span className="text-[9px]">Menu</span>
          </button>
          <button onClick={() => setView('cart')} className={`flex flex-col items-center w-16 relative ${view === 'cart' ? 'text-amber-800 font-extrabold' : 'text-neutral-400'}`}>
            <span className="text-xl">🛒</span>
            <span className="text-[9px]">Keranjang</span>
            {totalQuantity > 0 && <span className="absolute top-1 right-2 bg-amber-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{totalQuantity}</span>}
          </button>
          <button onClick={() => setView('report')} className={`flex flex-col items-center w-16 ${view === 'report' ? 'text-amber-800 font-extrabold' : 'text-neutral-400'}`}>
            <span className="text-xl">📊</span>
            <span className="text-[9px]">Laporan</span>
          </button>
        </nav>

      </div>
    </div>
  );
}