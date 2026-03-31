import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart, MessageCircle, Bookmark, Share2, Search,
  Music2, Volume2, VolumeX,
  ShoppingBag, Compass, Users, Send, PlusSquare, MoreHorizontal, Home
} from 'lucide-react';
import candosaLogo from '../images/candosa_logo.svg';
import candosaLogoDark from '../images/candosa_logo_dark.svg';
import tiktokLogo from '../images/tiktok_logo.svg';
import accountingFox from '../images/accountingFox.svg';

const RED   = '#fe2c55';
const TEAL  = '#25f4ee';

/* ─── Candosa icon-only (white star, transparent bg — for use on orange) ──── */
const CandosaIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg viewBox="0 0 32.163 32.333" width={size} height={size} fill="none">
    <path d="M15.9623 23.1363C15.8085 23.1363 15.6756 23.0854 15.5637 22.9834C15.4565 22.886 15.3889 22.7563 15.361 22.594C15.2491 21.8246 15.1302 21.1594 15.0044 20.5986C14.8832 20.0377 14.734 19.5626 14.5569 19.1732C14.3844 18.7793 14.1676 18.4525 13.9066 18.1929C13.6456 17.9287 13.3193 17.7132 12.9277 17.5463C12.5361 17.3794 12.063 17.2404 11.5083 17.1291C10.9582 17.0132 10.3056 16.9043 9.55049 16.8023C9.38268 16.7838 9.24517 16.7189 9.13796 16.6077C9.03541 16.4964 8.98413 16.362 8.98413 16.2044C8.98413 16.0468 9.03774 15.9124 9.14495 15.8011C9.25216 15.6899 9.38734 15.6227 9.55049 15.5995C10.4595 15.5022 11.2239 15.3863 11.8439 15.2519C12.4639 15.1128 12.9743 14.9228 13.3752 14.6817C13.7807 14.4407 14.107 14.1186 14.3541 13.7153C14.6011 13.3074 14.7993 12.7859 14.9484 12.1509C15.0976 11.5159 15.2351 10.7349 15.361 9.80783C15.3889 9.64559 15.4565 9.51581 15.5637 9.41847C15.6756 9.32113 15.8085 9.27246 15.9623 9.27246C16.1114 9.27246 16.2396 9.32113 16.3469 9.41847C16.4587 9.51581 16.5286 9.64559 16.5566 9.80783C16.6871 10.7349 16.827 11.5159 16.9761 12.1509C17.13 12.7813 17.3304 13.3004 17.5775 13.7083C17.8245 14.1116 18.1485 14.4338 18.5494 14.6748C18.9503 14.9158 19.4607 15.1059 20.0807 15.2449C20.7006 15.3793 21.4651 15.4975 22.3741 15.5995C22.5326 15.6227 22.6654 15.6899 22.7726 15.8011C22.8845 15.9124 22.9404 16.0468 22.9404 16.2044C22.9404 16.362 22.8845 16.4964 22.7726 16.6077C22.6654 16.7189 22.5302 16.7838 22.3671 16.8023C21.4628 16.9043 20.6983 17.0248 20.0737 17.1639C19.4537 17.2983 18.9409 17.486 18.5354 17.7271C18.1345 17.9681 17.8105 18.2926 17.5635 18.7005C17.3211 19.1037 17.123 19.6229 16.9692 20.2579C16.82 20.8883 16.6825 21.667 16.5566 22.594C16.5333 22.7563 16.4657 22.886 16.3538 22.9834C16.2466 23.0854 16.1161 23.1363 15.9623 23.1363Z" fill="white" />
  </svg>
);

/* ─── Avatar circle (gradient ring or solid) ─────────────────────────────── */
const AvatarRing: React.FC<{ gradient?: boolean; size?: number; children: React.ReactNode }> = ({
  gradient = false, size = 32, children
}) => (
  <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
    {gradient && (
      <div style={{
        position: 'absolute', inset: -2, borderRadius: '50%',
        background: `linear-gradient(135deg, ${TEAL}, ${RED})`,
      }} />
    )}
    <div style={{
      position: 'absolute', inset: gradient ? 1 : 0, borderRadius: '50%',
      background: '#fff',
    }} />
    <div style={{
      position: 'absolute', inset: gradient ? 3 : 0, borderRadius: '50%',
      overflow: 'hidden', background: '#eee',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {children}
    </div>
  </div>
);

/* ─── Badge ───────────────────────────────────────────────────────────────── */
const Badge: React.FC<{ n: number }> = ({ n }) => (
  <div style={{
    position: 'absolute', top: -4, right: -4,
    width: 16, height: 16, borderRadius: '50%',
    background: RED, color: 'white',
    fontSize: 9, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1.5px solid #fff',
  }}>{n}</div>
);

/* ─── Sidebar nav item ───────────────────────────────────────────────────── */
const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: number;
}> = ({ icon, label, active, badge }) => (
  <button
    className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 mb-0.5 relative"
    style={{ fontSize: 15, fontWeight: active ? 700 : 500, color: active ? RED : '#161823', background: 'transparent', textAlign: 'left' }}
  >
    <div style={{ position: 'relative', flexShrink: 0 }}>
      {icon}
      {badge !== undefined && <Badge n={badge} />}
    </div>
    {label}
  </button>
);

/* ─── Right action button ────────────────────────────────────────────────── */
const ActionBtn: React.FC<{ count: string; onClick?: () => void; children: React.ReactNode }> = ({ count, onClick, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
    <button
      onClick={onClick}
      style={{ width: 50, height: 50, borderRadius: '50%', background: 'rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      {children}
    </button>
    <span style={{ fontSize: 11, fontWeight: 600, color: '#161823' }}>{count}</span>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════════ */
export const TikTokAdPage: React.FC = () => {
  const navigate = useNavigate();
  const [liked,      setLiked]      = useState(false);
  const [likeCount,  setLikeCount]  = useState(24600);
  const [bookmarked, setBookmarked] = useState(false);
  const [muted,      setMuted]      = useState(true);

  const fmt = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);

  const YT_ID = 'ckOTohH6ao8';

  return (
    <div
      className="flex h-screen overflow-hidden select-none"
      style={{ background: '#fff', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#161823' }}
    >
      <style>{`
        @keyframes live-pulse {
          0%   { transform: scale(1); }
          40%  { transform: scale(1.18); }
          100% { transform: scale(1); }
        }
      `}</style>

      {/* ── Left sidebar ───────────────────────────────────────────────────── */}
      <aside style={{ width: 240, flexShrink: 0, background: '#fff', borderRight: '1px solid #e8e8e8', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '20px 20px 16px' }}>
          <img src={tiktokLogo} alt="TikTok" style={{ width: 32, height: 32 }} />
          <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: '-0.5px', color: '#000' }}>TikTok</span>
        </div>

        {/* Search */}
        <div style={{ padding: '0 14px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f1f1f2', borderRadius: 99, padding: '8px 16px' }}>
            <Search size={15} color="#888" />
            <span style={{ fontSize: 14, color: '#aaa' }}>Search</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0 8px' }}>
          <NavItem active icon={<Home size={22} color={RED} fill={RED} />} label="For You" />
          <NavItem icon={<ShoppingBag size={22} color="#161823" />} label="Shop" />
          <NavItem icon={<Compass size={22} color="#161823" />} label="Explore" />

          {/* Following — avatar ring */}
          <NavItem
            icon={
              <AvatarRing gradient size={28}>
                <img src={candosaLogo} alt="" style={{ width: 18, objectFit: 'contain' }} />
              </AvatarRing>
            }
            label="Following"
          />

          <NavItem icon={<Users size={22} color="#161823" />} label="Friends" />

          {/* LIVE — avatar ring red/pink */}
          <NavItem
            icon={
              <div style={{ position: 'relative', width: 28, height: 28, flexShrink: 0 }}>
                <div style={{ position: 'absolute', inset: -2, borderRadius: '50%', background: `linear-gradient(135deg, ${RED}, #ff85a1)` }} />
                <div style={{ position: 'absolute', inset: 1, borderRadius: '50%', background: '#fff' }} />
                <div style={{ position: 'absolute', inset: 3, borderRadius: '50%', background: '#FF4D06', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CandosaIcon size={13} />
                </div>
              </div>
            }
            label="LIVE"
          />

          <NavItem icon={<div style={{ position: 'relative' }}><Send size={22} color="#161823" /></div>} label="Messages" badge={1} />
          <NavItem icon={<MessageCircle size={22} color="#161823" />} label="Activity" badge={3} />
          <NavItem icon={<PlusSquare size={22} color="#161823" />} label="Upload" />

          {/* Profile */}
          <NavItem
            icon={
              <AvatarRing size={28}>
                <img src={candosaLogo} alt="" style={{ width: 20, objectFit: 'contain' }} />
              </AvatarRing>
            }
            label="Profile"
          />

          <NavItem icon={<MoreHorizontal size={22} color="#161823" />} label="More" />
        </nav>
      </aside>

      {/* ── Main ───────────────────────────────────────────────────────────── */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 24px', borderBottom: '1px solid #e8e8e8', background: '#fff', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            {['Following', 'For You', 'LIVE'].map(tab => (
              <div key={tab} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <button style={{ fontSize: 15, color: tab === 'For You' ? '#161823' : '#888', fontWeight: tab === 'For You' ? 700 : 500 }}>
                  {tab}
                </button>
                {tab === 'For You' && <div style={{ width: 24, height: 2, background: '#161823', borderRadius: 1 }} />}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {['Get Coins', 'Get App', 'PC App'].map(btn => (
              <button key={btn} style={{ fontSize: 13, color: '#444', background: '#f1f1f2', border: '1px solid #e0e0e0', borderRadius: 6, padding: '6px 12px', fontWeight: 500 }}>
                {btn}
              </button>
            ))}
            <AvatarRing size={32}>
              <img src={candosaLogo} alt="" style={{ width: 22, objectFit: 'contain' }} />
            </AvatarRing>
          </div>
        </div>

        {/* Video + right actions row */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden', background: '#fff' }}>

          {/* VIDEO — TikTok LIVE container, fills full height */}
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: '#3a3a4a' }}>
            <div style={{ position: 'absolute', inset: 0 }}>
              {/* YouTube background — oversized + centered to crop UI chrome */}
              <iframe
                src={`https://www.youtube.com/embed/${YT_ID}?autoplay=1&mute=1&loop=1&playlist=${YT_ID}&controls=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1`}
                allow="autoplay; fullscreen"
                style={{
                  position: 'absolute',
                  top: '50%', left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 'calc(100% + 320px)',
                  height: 'calc(100% + 180px)',
                  border: 'none',
                  pointerEvents: 'none',
                }}
              />

              {/* Subtle dark overlay for text contrast */}
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.18)' }} />

              {/* ── Top: Sponsored + mute ── */}
              <div style={{ position: 'absolute', top: 12, left: 12, right: 12, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11, color: 'white', fontWeight: 700, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', padding: '3px 10px', borderRadius: 4 }}>
                  Sponsored
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); setMuted(m => !m); }}
                  style={{ background: 'rgba(0,0,0,0.45)', borderRadius: '50%', width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  {muted ? <VolumeX size={15} color="white" /> : <Volume2 size={15} color="white" />}
                </button>
              </div>

              {/* ── Creator bar ── */}
              <div style={{ position: 'absolute', top: 52, left: 12, right: 12, zIndex: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#FF4D06', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <CandosaIcon size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: 'white', fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>@candosa</div>
                  <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 10 }}>❤️ 2.4K followers</div>
                </div>
                <button
                  onClick={() => navigate('/signup')}
                  style={{ background: RED, color: 'white', fontWeight: 700, fontSize: 11, borderRadius: 4, padding: '5px 10px', flexShrink: 0 }}
                >
                  + Follow
                </button>
                <button style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Share2 size={13} color="white" />
                </button>
              </div>

              {/* ── Pinned CTA notification ── */}
              <div style={{ position: 'absolute', top: 108, left: 12, right: 12, zIndex: 20 }}>
                <div style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', borderRadius: 6, padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: 'white', fontSize: 11, flex: 1 }}>📌 Try Candosa free — AI tax for Spain 🇪🇸</span>
                  <button
                    onClick={() => navigate('/landingpageWhatsapp')}
                    style={{ background: '#FF4D06', color: 'white', fontWeight: 800, fontSize: 10, borderRadius: 4, padding: '3px 8px', flexShrink: 0, whiteSpace: 'nowrap' }}
                  >
                    Go →
                  </button>
                </div>
              </div>

              {/* ── Bottom: caption + gift bar ── */}
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 20 }}>
                {/* Caption */}
                <div style={{ padding: '32px 12px 10px', background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 100%)' }}>
                  <p style={{ color: 'white', fontSize: 12, lineHeight: 1.4, marginBottom: 3 }}>
                    Never miss a Spanish tax deadline 💼 Veri*factu certified & AI-powered
                  </p>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10 }}>#tax #spain #autonomo #verifactu</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 5 }}>
                    <Music2 size={10} color="rgba(255,255,255,0.7)" />
                    <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10 }}>Candosa · Your tax, handled</span>
                  </div>
                </div>

                {/* Gift picker bar */}
                <div style={{ background: 'rgba(22,24,35,0.88)', backdropFilter: 'blur(12px)', padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  {[
                    { emoji: '🌹', label: 'Rose',      coins: 1  },
                    { emoji: '🤌', label: 'Mwah',      coins: 1  },
                    { emoji: '🎉', label: 'Confetti',  coins: 1  },
                    { emoji: '💼', label: 'Gestor',    coins: 20 },
                    { emoji: '📊', label: 'IVA',       coins: 5  },
                    { emoji: '💎', label: 'Diamond',   coins: 100},
                  ].map(g => (
                    <div key={g.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', flex: 1 }}>
                      <span style={{ fontSize: 26, lineHeight: 1 }}>{g.emoji}</span>
                      <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, marginTop: 3 }}>{g.label}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginTop: 2 }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#FFD700', display: 'inline-block' }} />
                        <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: 9.5 }}>{g.coins}</span>
                      </div>
                    </div>
                  ))}
                  <div style={{ background: '#FFD700', borderRadius: 20, padding: '4px 10px', display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0, marginLeft: 8 }}>
                    <span style={{ fontSize: 14 }}>🪙</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#111' }}>340</span>
                    <span style={{ fontSize: 10, color: '#555', fontWeight: 700 }}>∧</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BRAND PANEL — fox + logo */}
          <div style={{ width: 210, flexShrink: 0, background: '#0d0d1a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 20px', gap: 18, borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
            <img src={candosaLogoDark} alt="Candosa" style={{ height: 26 }} />
            <img src={accountingFox} alt="" style={{ width: 150, filter: 'drop-shadow(0 8px 28px rgba(255,77,6,0.45))' }} />
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: 'white', fontSize: 22, fontWeight: 900, lineHeight: 1.2, marginBottom: 6 }}>200 invoices.<br />15 minutes.</p>
              <p style={{ color: '#FF4D06', fontSize: 12, fontWeight: 600, marginBottom: 20 }}>AI tax for Spain 🇪🇸</p>
            </div>
            <button
              onClick={() => navigate('/landingpageWhatsapp')}
              style={{ background: '#FF4D06', color: 'white', fontWeight: 800, fontSize: 13, borderRadius: 24, padding: '10px 0', width: '100%', boxShadow: '0 4px 20px rgba(255,77,6,0.4)' }}
            >
              Try free →
            </button>
          </div>

          {/* RIGHT ACTIONS — white panel beside video */}
          <div style={{ width: 96, flexShrink: 0, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 80, gap: 20 }}>

            {/* LIVE avatar */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 4 }}>
              <div style={{ animation: 'live-pulse 0.75s ease-in-out infinite', transformOrigin: 'center' }}>
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: `conic-gradient(${RED}, ${TEAL}, ${RED})`, padding: 3 }}>
                  <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#fff', padding: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#FF4D06', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CandosaIcon size={28} />
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 5, background: RED, color: 'white', fontWeight: 800, fontSize: 10, padding: '2px 8px', borderRadius: 3, letterSpacing: '0.1em' }}>LIVE</div>
              <div style={{ marginTop: 3, width: 18, height: 18, borderRadius: '50%', background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'white', fontSize: 13, lineHeight: 1, fontWeight: 900 }}>+</span>
              </div>
            </div>

            <ActionBtn count={fmt(likeCount)} onClick={() => { setLiked(l => !l); setLikeCount(c => liked ? c - 1 : c + 1); }}>
              <Heart size={28} color={liked ? RED : '#161823'} fill={liked ? RED : 'transparent'} />
            </ActionBtn>
            <ActionBtn count="847"><MessageCircle size={28} color="#161823" /></ActionBtn>
            <ActionBtn count="3.2K" onClick={() => setBookmarked(b => !b)}>
              <Bookmark size={26} color={bookmarked ? '#f9c74f' : '#161823'} fill={bookmarked ? '#f9c74f' : 'transparent'} />
            </ActionBtn>
            <ActionBtn count="412"><Share2 size={26} color="#161823" /></ActionBtn>

            <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#161823', border: '3px solid #555', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Music2 size={8} color="white" />
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};
