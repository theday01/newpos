import { useState } from 'react';
import {
  Package, Users, Truck, Store, Receipt, BarChart3, Settings as SettingsIcon,
  LogOut, PanelRightClose, PanelRightDashed, PanelRightOpen, Menu, X,
  type LucideIcon,
} from 'lucide-react';
import { useAuth, AuthProvider } from '@/lib/auth';
import { SettingsProvider } from '@/lib/settings';
import POS from '@/pages/POS';
import Products from '@/pages/Products';
import Customers from '@/pages/Customers';
import Suppliers from '@/pages/Suppliers';
import Purchases from '@/pages/Purchases';
import Expenses from '@/pages/Expenses';
import Reports from '@/pages/Reports';
import SettingsPage from '@/pages/SettingsPage';
import Login from '@/pages/Login';
import Register from '@/pages/Register';

type SidebarMode = 'full' | 'icon' | 'hidden';
const SIDEBAR_KEY = 'pos_sidebar_mode';

const tabs = [
  { id: 'pos', label: 'نقطة البيع', short: 'بيع' },
  { id: 'products', label: 'المنتجات والمخزون', short: 'منتجات', icon: Package },
  { id: 'customers', label: 'العملاء والديون', short: 'عملاء', icon: Users },
  { id: 'suppliers', label: 'الموردون', short: 'موردون', icon: Truck },
  { id: 'purchases', label: 'المشتريات', short: 'مشتريات', icon: Store },
  { id: 'expenses', label: 'المصروفات', short: 'مصروفات', icon: Receipt },
  { id: 'reports', label: 'التقارير', short: 'تقارير', icon: BarChart3 },
  { id: 'settings', label: 'الإعدادات', short: 'إعدادات', icon: SettingsIcon },
] as const satisfies readonly { id: string; label: string; short: string; icon?: LucideIcon }[];

type TabId = (typeof tabs)[number]['id'];

function readSidebarMode(): SidebarMode {
  try {
    const v = localStorage.getItem(SIDEBAR_KEY);
    if (v === 'full' || v === 'icon' || v === 'hidden') return v;
  } catch {
    // ignore
  }
  return 'full';
}

function Shell() {
  const [tab, setTab] = useState<TabId>('pos');
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>(readSidebarMode);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { signOut } = useAuth();

  const updateSidebar = (mode: SidebarMode) => {
    setSidebarMode(mode);
    try {
      localStorage.setItem(SIDEBAR_KEY, mode);
    } catch {
      // ignore
    }
  };

  const go = (id: TabId) => {
    setTab(id);
    setMobileOpen(false);
  };

  const renderNav = (iconOnly: boolean) => (
    <>
      {tabs.map((item) => {
        const Icon = 'icon' in item ? item.icon : undefined;
        const active = tab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => go(item.id)}
            title={item.label}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors text-right ${
              active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            } ${iconOnly ? 'justify-center px-0' : ''}`}
          >
            {Icon ? (
              <Icon size={18} className="shrink-0" />
            ) : iconOnly ? (
              <span className="text-xs font-bold">{item.short}</span>
            ) : null}
            {!iconOnly && <span className="truncate">{item.label}</span>}
          </button>
        );
      })}
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-40 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-2">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          title="القائمة"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <span className="font-bold text-slate-900">{tabs.find((t) => t.id === tab)?.label}</span>
        <button onClick={() => signOut()} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100" title="تسجيل الخروج">
          <LogOut size={19} />
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-white pt-16 px-3" onClick={() => setMobileOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            {renderNav(false)}
            <button
              onClick={() => signOut()}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 w-full mt-2"
            >
              <LogOut size={18} /> تسجيل الخروج
            </button>
          </div>
        </div>
      )}

      {/* Floating button to bring back a hidden sidebar */}
      {sidebarMode === 'hidden' && (
        <button
          onClick={() => updateSidebar('full')}
          className="hidden lg:flex fixed top-4 right-4 z-40 items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 text-white shadow-lg hover:bg-slate-800"
          title="إظهار القائمة الجانبية"
        >
          <PanelRightOpen size={18} />
          <span className="text-xs font-medium">القائمة</span>
        </button>
      )}

      <div className="flex">
        {/* Desktop sidebar: full / icon-only / completely hidden */}
        {sidebarMode !== 'hidden' && (
          <aside
            className={`hidden lg:flex flex-col shrink-0 border-l border-slate-200 bg-white min-h-screen sticky top-0 h-screen transition-all duration-200 ${
              sidebarMode === 'icon' ? 'w-[68px] p-3' : 'w-60 p-4'
            }`}
          >
            <div className={`flex items-center gap-1 mb-5 ${sidebarMode === 'icon' ? 'flex-col' : ''}`}>
              <button
                onClick={() => updateSidebar('hidden')}
                className={`p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 ${
                  sidebarMode === 'full' ? 'flex-1 flex items-center gap-2' : ''
                }`}
                title="إخفاء القائمة تمامًا"
              >
                <PanelRightClose size={18} />
                {sidebarMode === 'full' && <span className="text-xs font-medium">إخفاء القائمة</span>}
              </button>
              <button
                onClick={() => updateSidebar(sidebarMode === 'icon' ? 'full' : 'icon')}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                title={sidebarMode === 'icon' ? 'توسيع القائمة' : 'طيّ القائمة إلى أيقونات'}
              >
                {sidebarMode === 'icon' ? <PanelRightOpen size={18} /> : <PanelRightDashed size={18} />}
              </button>
            </div>

            <nav className="flex flex-col gap-1 flex-1">{renderNav(sidebarMode === 'icon')}</nav>

            <button
              onClick={() => signOut()}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors ${
                sidebarMode === 'icon' ? 'justify-center px-0' : ''
              }`}
              title="تسجيل الخروج"
            >
              <LogOut size={18} className="shrink-0" />
              {sidebarMode !== 'icon' && <span>تسجيل الخروج</span>}
            </button>
          </aside>
        )}

        <main className="flex-1 min-w-0 p-4 lg:p-6">
          {tab === 'pos' && <POS />}
          {tab === 'products' && <Products />}
          {tab === 'customers' && <Customers />}
          {tab === 'suppliers' && <Suppliers />}
          {tab === 'purchases' && <Purchases />}
          {tab === 'expenses' && <Expenses />}
          {tab === 'reports' && <Reports />}
          {tab === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}

function Gate() {
  const { session, loading } = useAuth();
  const [authView, setAuthView] = useState<'login' | 'register'>('login');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-400 text-sm">جارٍ التحميل…</p>
      </div>
    );
  }
  if (!session) {
    return authView === 'login' ? (
      <Login onGoRegister={() => setAuthView('register')} />
    ) : (
      <Register onGoLogin={() => setAuthView('login')} />
    );
  }
  return (
    <SettingsProvider>
      <Shell />
    </SettingsProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
