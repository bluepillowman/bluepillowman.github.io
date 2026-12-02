/*! HTML5-Mini-Music-Player, upstream revision 6b788e1974f966c432ab56666ce6419b088ba3c2
 * https://github.com/FlyingIceyyds/HTML5-Mini-Music-Player
 * BSD 3-Clause License
 * 
 * Copyright (c) 2026, FlyingIceyyds
 * 
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 * 
 * 1. Redistributions of source code must retain the above copyright notice, this
 *    list of conditions and the following disclaimer.
 * 
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 * 
 * 3. Neither the name of the copyright holder nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 * 
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
 * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */
const blogPlayerHost = document.getElementById('bluedream-mini-music');

/**
 * 极简悬浮音乐播放器 - JavaScript
 * @FlyingIceyyds | www.无名.top
 */

/* 内置 EQ 预设 */
const EQ_PRESETS = [
  { id: 'treble', name: '高音增强', gains: [-3, -2, -1, 0, 0.5, 1.5, 3, 4, 5, 5] },
  { id: 'bass', name: '低音增强', gains: [5, 4, 3, 1.5, 0, -1, -1.5, -2, -2.5, -3] },
  { id: 'loudness', name: '响度', gains: [4.5, 3.5, 2, 0, -1, 0.5, 2, 3, 3.5, 4] },
  { id: 'rock', name: '摇滚 (Rock)', gains: [3.5, 2.5, -1, -1, -1.5, -0.5, 0, 2, 4, 5] },
  { id: 'jazz', name: '爵士 (Jazz)', gains: [3, 2, 1, 0.5, 0, -1, 1, 2, 3, 2.5] },
  { id: 'pop', name: '流行 (Pop)', gains: [4, 3, 1, 0, 0.5, 1.5, 2.5, 3.5, 4, 4.5] },
  { id: 'classical', name: '古典 (Classical)', gains: [1, 0.5, 0, 0, -0.5, 0, 1, 2, 2.5, 3] },
  { id: 'metal', name: '金属 (Metal)', gains: [7, 5, 3, 0, -2, 0, 1, 4, 6, 7] },
  { id: 'acoustic', name: '原声/民谣 (Acoustic)', gains: [3, 2, 1, 0.5, 0, 0.5, 1.5, 2.5, 3, 2] },
  { id: 'hiphop', name: '嘻哈 (HipHop)', gains: [8, 6, 4, 2, 0, -1, 1, 2, 3, 3] },
  { id: 'electronic', name: '电子 (Electronic)', gains: [6, 4, 1, -1, -2, 0, 2, 4, 5, 5.5] }
];

let _dynamicMusicStyleEl = document.getElementById('dynamic-music-style');

/* 加载CSS样式表 */
(function () {
    if (_dynamicMusicStyleEl) {
        _dynamicMusicStyleEl.setAttribute('data-swup-theme', '');
        return;
    }
    const style = document.createElement('style');
    style.id = 'dynamic-music-style';
    style.setAttribute('data-swup-theme', '');
    style.textContent = `
    .music,.music *,.expand-panel,.expand-panel *,.music-context-menu,.music-context-menu *,.music-toggle-btn,.music-toggle-btn *{-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;}
    .music button:focus,.music button:active,.music [role="button"]:focus,.music [role="button"]:active,.expand-panel button:focus,.expand-panel button:active,.expand-panel [role="button"]:focus,.expand-panel [role="button"]:active,.music-context-menu button:focus,.music-context-menu button:active,.music-context-menu [role="button"]:focus,.music-context-menu [role="button"]:active{outline:none;}
    .music-box{width:50px;height:50px;overflow:hidden;border-radius:50px;background:rgba(255,255,255,0.25);box-shadow:0 8px 32px 0 rgba(31,38,135,0.37);backdrop-filter:blur(10px) saturate(180%);-webkit-backdrop-filter:blur(10px) saturate(180%);position:relative;flex-shrink:0;}
    .music{box-sizing:content-box;position:fixed;bottom:45px;left:20px;width:50px;height:48px;background:rgba(255,255,255,0.35);/*box-shadow:0px 0px 0px 1px rgba(80,80,80,0.5);*/box-shadow:0 4px 6px rgba(0, 0, 0, 0.1);border-radius:50px;overflow:visible;backdrop-filter:blur(30px) saturate(200%);-webkit-backdrop-filter:blur(30px) saturate(200%);border:3px solid rgba(255,255,255,0.8);transition:width 0.5s,background 0.4s,bottom 0.45s cubic-bezier(.4,0,.2,1);display:flex;align-items:center;z-index:999;}
    .music:hover{width:296px;background:rgba(255,255,255,0.8);box-shadow:0 8px 32px 0 rgba(31,38,135,0.37);}
    .music-img{width:50px;height:50px;transition:transform 0.4s linear;}
    .play-btn{-webkit-tap-highlight-color:transparent;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:30px;height:30px;background:rgba(70, 70, 70, 0.28);border-radius:50%;display:none;align-items:center;justify-content:center;cursor:pointer;}
    .music-info{display:none;flex-direction:row;align-items:center;height:48px;margin-left:12px;padding-right:10px;flex:1 1 0%;min-width:0;width:auto;overflow:hidden;}
    .music-box:hover .play-btn{display:flex!important;}
    .music:hover .music-info{display:flex;}
    .music-box .note-icon{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:35px;height:35px;display:none;pointer-events:none;z-index:2;}
    .music-box.show-note .note-icon{display:block;}
    .info-texts{display:flex;flex-direction:column;justify-content:center;flex:1;min-width:0;}
    .song-title{font-size:16px;font-weight:bold;color:var(--mini-accent);line-height:1.2;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-align:center;position:relative;}
    .song-title.scrolling{text-align:left;}
    .song-title.scrolling .song-title-inner{display:inline-block;padding-right:50px;animation:song-title-scroll var(--song-title-duration,8s) linear infinite;}
    @keyframes song-title-scroll{0%{transform:translateX(0);}100%{transform:translateX(-50%);}}
    .song-lyric{font-size:13px;color:#FF9A3D;line-height:22px;font-weight:bold;height:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;}
    .song-lyric-anim{display:inline-block;opacity:0;transform:translateY(10px);animation:lyric-fade-move 0.5s cubic-bezier(.4,0,.2,1) forwards;}
    @keyframes lyric-fade-move{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}
    .expand-btn{-webkit-tap-highlight-color:transparent;margin-left:10px;background:var(--mini-accent);color:#fff;border:none;border-radius:16px;padding:6px 9px;cursor:pointer;font-size:13px;height:32px;display:flex;align-items:center;justify-content:center;transition:background 0.2s,transform 0.3s;}
    .expand-btn:hover{background:var(--mini-accent-hover);}
    .expand-btn.active{transform:rotate(180deg);}
    .music.panel-open{bottom:var(--music-panel-bottom,150px)!important;transition:left 0.8s cubic-bezier(.4,0,.2,1),bottom 0.45s cubic-bezier(.4,0,.2,1),width 0.5s,background 0.4s;}
    .expand-panel{position:fixed;bottom:20px;left:20px;width:50px;height:0;opacity:0;overflow:hidden;background:rgba(255,255,255,0.80);backdrop-filter:blur(18px) saturate(200%);-webkit-backdrop-filter:blur(18px) saturate(200%);border:3px solid rgba(255,255,255,0.9);border-radius:30px 30px 30px 30px;box-shadow:0 8px 32px 0 rgba(31,38,135,0.37);z-index:998;transition:width 0.45s cubic-bezier(.4,0,.2,1),height 0.45s cubic-bezier(.4,0,.2,1),opacity 0.35s;display:flex;flex-direction:column;box-sizing:border-box;padding:0;}
    .expand-panel.open{width:298px;height:var(--expand-panel-height,200px);opacity:1;padding:60px 8px 8px;}
    .ep-lyrics{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;overflow:hidden;min-height:0;position:relative;--ep-lyric-scroll-duration:320ms;}
    .ep-lyrics.overlay-open .ep-lyric-line,.ep-lyrics.overlay-open .ep-lyric-trans{display:none;}
    .ep-lyric-line{width:100%;text-align:center;/*white-space:nowrap;overflow:hidden;*/text-overflow:ellipsis;transition:all 0.4s cubic-bezier(.4,0,.2,1);padding:2px 0;will-change:transform,opacity;}
    .ep-lyric-line.prev,.ep-lyric-line.next{font-size:12px;color:rgba(100,100,100,0.55);font-weight:normal;}
    .ep-lyric-line.current{font-size:16px;color:var(--mini-accent);font-weight:bold;transform:scale(1.05);}
    .ep-lyric-line.selected{font-size:16px;color:#333;font-weight:600;transform:scale(1.04);}
    .ep-lyric-trans{width:100%;text-align:center;font-size:11px;color:rgba(120,120,120,0.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 0 2px;transition:opacity 0.3s;will-change:transform,opacity;}
    .ep-lyric-trans.current-trans{color:#555;font-weight:600;}
    .ep-lyric-trans.selected-trans{color:#333;font-weight:600;}
    .ep-lyric-line.center-focus-bg,.ep-lyric-trans.center-focus-bg{/*border-radius:8px;*/transition:background 0.18s ease,color 0.2s ease;}
    .ep-lyrics.ep-hovering .ep-lyric-line.center-focus-bg,.ep-lyrics.ep-hovering .ep-lyric-trans.center-focus-bg{background:#99999925;}
    .ep-lyrics.ep-scroll-up .ep-lyric-line,.ep-lyrics.ep-scroll-up .ep-lyric-trans{animation:ep-lyrics-scroll-up var(--ep-lyric-scroll-duration) cubic-bezier(.22,.61,.36,1);}
    .ep-lyrics.ep-scroll-down .ep-lyric-line,.ep-lyrics.ep-scroll-down .ep-lyric-trans{animation:ep-lyrics-scroll-down var(--ep-lyric-scroll-duration) cubic-bezier(.22,.61,.36,1);}
    .ep-lyrics.ep-scroll-fast{--ep-lyric-scroll-duration:140ms;}
    @keyframes ep-lyrics-scroll-up{from{transform:translateY(16px);opacity:.35;}to{transform:translateY(0);opacity:1;}}
    @keyframes ep-lyrics-scroll-down{from{transform:translateY(-16px);opacity:.35;}to{transform:translateY(0);opacity:1;}}
    .ep-controls{display:flex;align-items:center;gap:1px;margin-top:6px;width:100%;padding:0 3px;}
    .ep-ctrl-btn{background:none;border:none;cursor:pointer;padding:4px;display:flex;align-items:center;justify-content:center;border-radius:50%;transition:background 0.2s;flex-shrink:0;}
    .ep-ctrl-btn:hover{background:rgb(var(--mini-accent-rgb) / 0.13);}
    .ep-ctrl-btn svg{width:22px;height:22px;}
    .ep-progress-wrap{flex:1;display:flex;align-items:center;gap:6px;min-width:0;}
    .ep-progress-bar{flex:1;height:4px;background:rgba(0,0,0,0.10);border-radius:2px;cursor:pointer;position:relative;overflow:hidden;}
    .ep-progress-fill{height:100%;background:linear-gradient(90deg,var(--mini-accent),var(--mini-accent-bright));border-radius:2px;width:0%;transition:width 0.2s linear;}
    .ep-time{font-size:10px;color:#888;min-width:32px;text-align:center;flex-shrink:0;user-select:none;}
    .ep-list-btn{background:none;border:none;cursor:pointer;padding:4px;display:flex;align-items:center;justify-content:center;border-radius:50%;transition:background 0.2s;flex-shrink:0;}
    .ep-list-btn:hover{background:rgb(var(--mini-accent-rgb) / 0.13);}
    .ep-list-btn svg{width:20px;height:20px;}
    .ep-playlist{position:absolute;top:0;left:0;right:0;bottom:0;/*background:rgba(255,255,255,0.3);backdrop-filter:blur(100px);*/border-radius:23px;z-index:10;display:flex;flex-direction:column;opacity:0;pointer-events:none;transform:translateY(12px);transition:opacity 0.3s,transform 0.3s;margin-top:8px;}
    .ep-playlist.show{opacity:1;pointer-events:auto;transform:translateY(0);}
    .ep-playlist-header{display:flex;align-items:center;justify-content:space-between;padding:3px 19px;font-size:14px;font-weight:bold;color:var(--mini-accent);margin-top:5px;}
    .ep-playlist-close{background:none;border:none;cursor:pointer;font-size:18px;color:#999;padding:2px 6px;border-radius:50%;transition:background 0.2s;}
    .ep-playlist-close:hover{background:rgba(0,0,0,0.06);}
    .ep-playlist-list{flex:1;overflow-y:auto;padding:0 10px 0;overscroll-behavior:contain;}
    .ep-playlist-list::-webkit-scrollbar{width:3px;}
    .ep-playlist-list::-webkit-scrollbar-thumb{background:var(--mini-accent);border-radius:3px;}
    .ep-playlist-item{padding:8px 10px;border-radius:8px;cursor:pointer;font-size:13px;color:#444;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background 0.2s;margin-bottom:2px;display:flex;align-items:center;gap:8px;}
    .ep-playlist-item:hover{background:rgb(var(--mini-accent-rgb) / 0.10);}
    .ep-playlist-item.active{color:var(--mini-accent);font-weight:bold;background:rgb(var(--mini-accent-rgb) / 0.08);}
    .ep-playlist-item .ep-item-icon{width:16px;height:16px;flex-shrink:0;display:flex;align-items:center;justify-content:center;}
    .ep-playlist-item .ep-item-icon svg{width:16px;height:16px;}
    .ep-playlist-item .ep-item-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;}
    .ep-playlist-item.folder-item{color:var(--mini-accent);font-weight:500;}
    .ep-playlist-item.folder-item:hover{background:rgb(var(--mini-accent-rgb) / 0.15);}
    .ep-playlist-back{padding:6px 10px;border-radius:8px;cursor:pointer;font-size:12px;color:#888;display:flex;align-items:center;gap:6px;margin-bottom:4px;transition:background 0.2s;}
    .ep-playlist-back:hover{background:rgba(0,0,0,0.06);color:#666;}
    .ep-playlist-back svg{width:14px;height:14px;flex-shrink:0;}
    .ep-playlist-back .back-text{flex-shrink:0;}
    .ep-playlist-back .back-path{flex:1;min-width:0;text-align:right;color:#aaa;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .ep-eq{position:absolute;top:0;left:0;right:0;bottom:0;/*background:rgba(255,255,255,0.1);backdrop-filter:blur(100px);*/border-radius:23px;z-index:10;display:flex;flex-direction:column;opacity:0;pointer-events:none;transform:translateY(12px);transition:opacity 0.3s,transform 0.3s;margin-top:8px;}
    .ep-eq.show{opacity:1;pointer-events:auto;transform:translateY(0);}
    .ep-eq-header{display:flex;align-items:center;justify-content:space-between;padding:3px 19px;font-size:14px;font-weight:bold;color:var(--mini-accent);margin-top:5px;}
    .ep-eq-close{background:none;border:none;cursor:pointer;font-size:18px;color:#999;padding:2px 6px;border-radius:50%;transition:background 0.2s;}
    .ep-eq-close:hover{background:rgba(0,0,0,0.06);}
    .ep-eq-bands{flex:1;overflow:auto;padding:2px 10px 2px 10px;display:grid;grid-template-columns:repeat(5,1fr);gap:5px;overscroll-behavior:contain;}
    .ep-eq-bands::-webkit-scrollbar{display: none;}
    .ep-eq-band{background:rgba(255,255,255,0.20);border-radius:12px;padding:0 8px;display:flex;flex-direction:column;align-items:center;gap:35px;font-family:none;}
    .ep-eq-label{font-size:11px;color:var(--mini-accent);font-weight:700;}
    .ep-eq-value{font-size:10px;color:#666;}
    .ep-eq-slider{width:300%;transform:rotate(270deg);}
    .ep-eq-footer{padding:6px 10px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;}
    .ep-eq-presets{display:flex;align-items:center;gap:6px;flex:1;min-width:0;}
    .ep-eq-preset-btn{background:rgb(var(--mini-accent-rgb) / 0.12);color:var(--mini-accent);border:none;border-radius:13px;padding:6px 10px;cursor:pointer;font-size:12px;white-space:nowrap;}
    .ep-eq-preset-btn:hover{background:rgb(var(--mini-accent-rgb) / 0.18);}
    .ep-eq-preset-btn.danger{background:rgba(244,67,54,0.12);color:#f44336;}
    .ep-eq-preset-btn.danger:hover{background:rgba(244,67,54,0.18);}
    .ep-eq-preset-select{height:28px;max-width:120px;min-width:0;border-radius:10px;border:1px solid var(--mini-accent);background:rgba(255,255,255,0);font-size:12px;color:var(--mini-accent);outline:none;cursor:pointer;appearance:none;-webkit-appearance:none;-moz-appearance:none;text-align:center;padding:0 5px;}
    .ep-eq-preset-select:hover{border-color:var(--mini-accent-hover);background:rgba(255,255,255,0.35);}
    .ep-eq-preset-select:focus{border-color:var(--mini-accent);box-shadow:0 0 0 3px rgb(var(--mini-accent-rgb) / 0.2);}
    .ep-eq-preset-select option{background:white;color:var(--mini-accent);font-size:12px;}
    .ep-eq-preset-select option:checked{background:var(--mini-accent);color:white;}
    .ep-eq-preset-select optgroup{color:#FF9A3D;}
    .ep-eq-reset{background:var(--mini-accent);color:#fff;border:none;border-radius:13px;padding:6px 10px;cursor:pointer;font-size:12px;}
    .ep-eq-reset:hover{background:var(--mini-accent-hover);}
    @keyframes img-rotate{0%{transform:rotate(0);}100%{transform:rotate(360deg);}}
    @keyframes img-rotate-reset{from{transform:rotate(var(--img-rotate-angle,0deg));}to{transform:rotate(0deg);}}
    @media (max-width:600px){.expand-panel{left:-340px;width:50px;transition:left 0.8s cubic-bezier(.4,0,.2,1),width 0.45s cubic-bezier(.4,0,.2,1),height 0.45s cubic-bezier(.4,0,.2,1),opacity 0.35s;}.expand-panel.open{width:50px;}.expand-panel.mobile-show{left:55px!important;width:262px;}.music{bottom:72px;left:-340px;width:50px;min-width:50px;transition:left 0.8s cubic-bezier(.4,0,.2,1),width 1s,bottom 0.45s cubic-bezier(.4,0,.2,1);z-index:9999;background:rgba(255,255,255,0.8);-webkit-box-shadow:0px 0px 0px 1px rgba(80,80,80,0.5);border-radius:50px;overflow:visible;backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);border:3px solid rgba(255,255,255,0.18);box-shadow:0 8px 32px 0 rgba(31,38,135,0.37);}
    .music.expanded{left:55px!important;}
    .music-info{display:flex!important;width:auto!important;flex:1 1 0%;min-width:0;}
    .play-btn,.music-toggle-btn{display:flex!important;}}
    .music-toggle-btn{-webkit-tap-highlight-color:transparent;position:fixed;left:10px;bottom:80px;width:36px;height:36px;background:rgba(255,255,255,0.85);border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.15);align-items:center;justify-content:center;cursor:pointer;z-index:10000;display:none;border:none;border:2px rgb(255 255 255 / 90%) solid;backdrop-filter:blur(20px) saturate(300%);-webkit-backdrop-filter:blur(20px) saturate(300%);}
    .music-toggle-btn svg{width:18px;height:18px;}
    .lock-btn{-webkit-tap-highlight-color:transparent;position:absolute;left:0;transform:translateX(-50%);width:25px;height:25px;/*background:rgba(0,0,0,0.45);*/background:rgb(200 200 200 / 45%);border:none;border-radius:50%;cursor:pointer;color:#fff;font-size:14px;align-items:center;justify-content:center;transition:left 0.3s ease;z-index:5;display:none;box-shadow:inset 0px 0px 15px 1px rgb(161 161 161/50%);overflow:hidden;}
    .lock-btn svg{width:16px;height:16px;}
    .music:hover .lock-btn{display:flex;top:-11px;left:54px;width:22px;height:22px;}
    @media (min-width:601px){.lock-btn{align-items:center;justify-content:center;}
    .music.locked{width:296px!important;background:rgba(255,255,255,0.55);backdrop-filter:blur(18px) saturate(500%);-webkit-backdrop-filter:blur(18px) saturate(500%);border:3px solid rgba(255,255,255,0.18);box-shadow:0 8px 32px 0 rgba(31,38,135,0.37);}
    .music.locked .music-info{display:flex;}
    .music.hover-active{box-shadow:0 8px 32px 0 rgba(31,38,135,0.37);}
    .music.hover-active .music-info{display:flex;}}
    .next-icon{width:18px;height:18px;}
    .music-context-menu{position:fixed;left:0;top:0;min-width:180px;padding:8px;background:rgba(255,255,255,0.92);backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);border:2px solid rgba(255,255,255,0.85);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,0.18);z-index:10001;opacity:0;transform:scale(0.98) translateY(6px);pointer-events:none;transition:opacity 0.15s ease,transform 0.15s ease;}
    .music-context-menu.show{opacity:1;transform:scale(1) translateY(0);pointer-events:auto;}
    .music-context-menu .mcm-item{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 10px;border-radius:10px;font-size:13px;color:#333;cursor:pointer;user-select:none;}
    .music-context-menu .mcm-item:hover{background:rgb(var(--mini-accent-rgb) / 0.13);}
    .music-context-menu .mcm-item.mcm-disabled{opacity:0.55;cursor:not-allowed;}
    .music-context-menu .mcm-item.mcm-disabled:hover{background:transparent;}
    .music-context-menu .mcm-sep{height:1px;background:rgba(0,0,0,0.08);margin:6px 6px;}
    .music-context-menu .mcm-right{color:var(--mini-accent);font-weight:700;font-size:12px;}
    .music-context-menu .mcm-submenu{position:absolute;bottom:0;left:100%;min-width:170px;padding:8px;background:rgba(255,255,255,0.92);backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);border:2px solid rgba(255,255,255,0.85);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,0.18);opacity:0;transform:translateX(6px) scale(0.98);pointer-events:none;transition:opacity 0.15s ease,transform 0.15s ease;}
    .music-context-menu.submenu-left .mcm-submenu{left:auto;right:100%;transform:translateX(-6px) scale(0.98);}
    .music-context-menu .mcm-item.mcm-submenu-host:hover .mcm-submenu{opacity:1;transform:translateX(0) scale(1);pointer-events:auto;}
    .music-context-menu.submenu-left .mcm-item.mcm-submenu-host:hover .mcm-submenu{transform:translateX(0) scale(1);}
    .music-context-menu .mcm-submenu:hover{opacity:1;transform:translateX(0) scale(1);pointer-events:auto;}
    .music-context-menu .mcm-submenu.show{opacity:1;transform:translateX(0) scale(1);pointer-events:auto;}
    .music-context-menu.submenu-left .mcm-submenu.show{transform:translateX(0) scale(1);}
    .music-context-menu .mcm-check{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:5px;border:2px solid rgb(var(--mini-accent-rgb) / 0.45);}
    .music-context-menu .mcm-check.on{background:var(--mini-accent);border-color:var(--mini-accent);}
    .music-context-menu .mcm-check.on::after{content:'';display:block;width:8px;height:4px;border-left:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(-45deg);margin-top:-1px;}
    .music-context-menu .mcm-mode-icon{margin-left:auto;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;color:var(--mini-accent);}
    .music-context-menu .mcm-mode-icon svg{width:16px;height:16px;display:block;}
    .music, .music *, .expand-panel, .expand-panel *, .music-context-menu, .music-context-menu *{user-select:none;-webkit-user-select:none;}
    .music-info, .music-info *, .ep-lyrics, .ep-lyrics *{cursor:default;}
    .play-btn, .expand-btn, .lock-btn, .ep-ctrl-btn, .ep-list-btn, .ep-playlist-close, .ep-playlist-item, .music-toggle-btn{cursor:pointer;}
    .ep-eq-slider{width:300%;transform:rotate(270deg);-webkit-appearance:none;appearance:none;background:transparent;cursor:pointer;outline:none;height:4px;margin:10px 0;}
    .ep-eq-slider::-webkit-slider-runnable-track{width:100%;/*height:4px;*/background:#f0f0f0;border-radius:5px;box-shadow:inset 0 1px 3px rgba(0,0,0,0.1);}
    .ep-eq-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:14px;height:14px;background: var(--mini-accent);border-radius:50%;box-shadow:0 2px 6px rgb(var(--mini-accent-rgb) / 0.4);transition:transform 0.1s ease,box-shadow 0.1s ease;}
    .ep-eq-slider:focus::-webkit-slider-thumb{box-shadow: 0 0 0 4px rgb(var(--mini-accent-rgb) / 0.2);}
    .ep-eq-slider::-moz-range-track{width:100%;height:4px;background:#d0d0d0;border-radius:2px;box-shadow: inset 0 1px 3px rgba(0,0,0,0.1);}
    .ep-eq-slider::-moz-range-progress{height:4px;background:var(--mini-accent);border-radius:2px;}
    .ep-eq-slider::-moz-range-thumb{width:14px;height:14px;background:var(--mini-accent);border:none;border-radius:50%;box-shadow:0 2px 6px rgb(var(--mini-accent-rgb) / 0.4);transition:transform 0.1s ease,box-shadow 0.1s ease;}
    .ep-eq-slider:focus::-moz-range-thumb{box-shadow:0 0 0 4px rgb(var(--mini-accent-rgb) / 0.2);}
    .ep-eq-slider::-ms-track{width:100%;height:4px;background:transparent;border-color:transparent;color:transparent;}
    .ep-eq-slider::-ms-fill-lower{background:var(--mini-accent);border-radius:2px;}
    .ep-eq-slider::-ms-fill-upper{background:#d0d0d0;border-radius:2px;}
    .ep-eq-slider::-ms-thumb{width:14px;height:14px;background:var(--mini-accent);border:none;border-radius:50%;box-shadow:0 2px 6px rgb(var(--mini-accent-rgb) / 0.4);margin-top:0;}
    .ep-eq-slider:focus::-ms-thumb{box-shadow:0 0 0 4px rgb(var(--mini-accent-rgb) / 0.2);}
    .is-mobile-device .expand-panel{left:-340px;width:50px;transition:left 0.8s cubic-bezier(.4,0,.2,1),width 0.45s cubic-bezier(.4,0,.2,1),height 0.45s cubic-bezier(.4,0,.2,1),opacity 0.35s;}
    .is-mobile-device .expand-panel.open{width:50px;}
    .is-mobile-device .expand-panel.mobile-show{left:55px!important;width:262px;}
    .is-mobile-device .music{bottom:72px;left:-340px;width:50px;min-width:50px;transition:left 0.8s cubic-bezier(.4,0,.2,1),width 1s,bottom 0.45s cubic-bezier(.4,0,.2,1);z-index:9999;background:rgba(255,255,255,0.8);-webkit-box-shadow:0px 0px 0px 1px rgba(80,80,80,0.5);border-radius:50px;overflow:visible;backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);border:3px solid rgba(255,255,255,0.18);box-shadow:0 8px 32px 0 rgba(31,38,135,0.37);}
    .is-mobile-device .music.expanded{left:55px!important;}
    .is-mobile-device .music-info{display:flex!important;width:auto!important;flex:1 1 0%;min-width:0;}
    .is-mobile-device .play-btn,.is-mobile-device .music-toggle-btn{display:flex!important;}
    .is-mobile-device .music:hover{width:50px;min-width:50px;background:rgba(255,255,255,0.8);}
    .is-mobile-device .music:hover .music-info{width:auto!important;}
    .is-mobile-device .music:hover .lock-btn{display:none;}
    .ep-tooltip{position:fixed;left:0;top:0;z-index:10002;display:block;max-width:260px;padding:7px 10px;border-radius:12px;background:rgba(255,255,255,0.92);backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);border:2px solid rgba(255,255,255,0.85);box-shadow:0 12px 40px rgba(0,0,0,0.14);font-size:12px;color:#333;line-height:1.2;white-space:nowrap;pointer-events:none;opacity:0;transform:translateY(6px) scale(0.98);transition:opacity 0.12s ease,transform 0.12s ease;}
    .ep-tooltip.show{opacity:1;transform:translateY(0) scale(1);}
    .ep-tooltip::after{content:'';position:absolute;left:50%;top:100%;transform:translateX(-50%);width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:8px solid rgba(255,255,255,0.92);filter:drop-shadow(0 2px 2px rgba(0,0,0,0.08));}
    .ep-tooltip.place-bottom::after{top:auto;bottom:100%;border-top:none;border-bottom:8px solid rgba(255,255,255,0.92);}
    `;
    document.head.appendChild(style);
    _dynamicMusicStyleEl = style;
})();

/* 加载HTML结构 */
(function () {
    if (document.getElementById('dynamic-music-player')) return;
    const musicHtml = `
    <!-- 音乐播放器 by MyBlog.top -->
    <button class="music-toggle-btn" title="展开播放器" style="display:none;">
        <svg class="toggle-icon" viewBox="0 0 24 24">
            <path d="M14.3187 2.50498C13.0514 2.35716 11.8489 3.10033 11.4144 4.29989C11.3165 4.57023 11.2821 4.86251 11.266 5.16888C11.2539 5.40001 11.2509 5.67552 11.2503 6L11.25 6.45499C11.25 6.4598 11.25 6.4646 11.25 6.46938V14.5359C10.4003 13.7384 9.25721 13.25 8 13.25C5.37665 13.25 3.25 15.3766 3.25 18C3.25 20.6234 5.37665 22.75 8 22.75C10.6234 22.75 12.75 20.6234 12.75 18V9.21059C12.8548 9.26646 12.9683 9.32316 13.0927 9.38527L15.8002 10.739C16.2185 10.9481 16.5589 11.1183 16.8378 11.2399C17.119 11.3625 17.3958 11.4625 17.6814 11.4958C18.9486 11.6436 20.1511 10.9004 20.5856 9.70089C20.6836 9.43055 20.7179 9.13826 20.7341 8.83189C20.75 8.52806 20.75 8.14752 20.75 7.67988L20.7501 7.59705C20.7502 7.2493 20.7503 6.97726 20.701 6.71946C20.574 6.05585 20.2071 5.46223 19.6704 5.05185C19.4618 4.89242 19.2185 4.77088 18.9074 4.6155L16.1999 3.26179C15.7816 3.05264 15.4412 2.88244 15.1623 2.76086C14.8811 2.63826 14.6043 2.53829 14.3187 2.50498Z" fill="var(--mini-accent)"/>
        </svg>
    </button>
    <div class="music" id="dynamic-music-player">
        <div class="music-box">
            <img class="music-img" alt="音乐播放器封面图">
            <button class="play-btn" type="button" aria-label="播放"></button>
            <svg class="note-icon" viewBox="0 0 24 24" fill="none">
                <g id="SVGRepo_bgCarrier" stroke-width="0"/>
                <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>
                <g id="SVGRepo_iconCarrier">
                <path d="M9.772 4.28c.56-.144 1.097.246 1.206.814.1.517-.263 1.004-.771 1.14A7 7 0 1 0 19 12.9c.009-.5.4-.945.895-1 .603-.067 1.112.371 1.106.977L21 13c0 .107-.002.213-.006.32a.898.898 0 0 1 0 .164l-.008.122a9 9 0 0 1-9.172 8.392A9 9 0 0 1 9.772 4.28z" fill="#ffffff"/>
                <path d="M15.93 13.753a4.001 4.001 0 1 1-6.758-3.581A4 4 0 0 1 12 9c.75 0 1.3.16 2 .53 0 0 .15.09.25.17-.1-.35-.228-1.296-.25-1.7a58.75 58.75 0 0 1-.025-2.035V2.96c0-.52.432-.94.965-.94.103 0 .206.016.305.048l4.572 1.689c.446.145.597.23.745.353.148.122.258.27.33.446.073.176.108.342.108.801v1.16c0 .518-.443.94-.975.94a.987.987 0 0 1-.305-.049l-1.379-.447-.151-.05c-.437-.14-.618-.2-.788-.26a5.697 5.697 0 0 1-.514-.207 3.53 3.53 0 0 1-.213-.107c-.098-.05-.237-.124-.521-.263L16 6l.011 7c0 .255-.028.507-.082.753h.001z" fill="#ffffff"/>
                </g>
            </svg>
        </div>
        <button class="lock-btn" title="锁定播放器"><svg width="16" height="16" viewBox="-2.5 0 17 17" id="meteor-icon-kit__solid-lock-open-s" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 7.063V5C1.5 2.51472 3.51472 0.5 6 0.5C8.4853 0.5 10.5 2.51472 10.5 5H7.5C7.5 4.17157 6.8284 3.5 6 3.5C5.1716 3.5 4.5 4.17157 4.5 5V7H10C11.1046 7 12 7.8954 12 9V15C12 16.1046 11.1046 17 10 17H2C0.89543 17 0 16.1046 0 15V9C0 8.0681 0.63739 7.285 1.5 7.063zM6 10C5.4477 10 5 10.4477 5 11V13C5 13.5523 5.4477 14 6 14C6.5523 14 7 13.5523 7 13V11C7 10.4477 6.5523 10 6 10z" fill="#758CA3"/></svg></button>
        <div class="music-info">
            <div class="info-texts">
                <div class="song-title">加载中...</div>
                <div class="song-lyric">Loading...</div>
            </div>
            <button class="expand-btn" type="button" aria-controls="expand-panel" aria-expanded="false" title="展开歌词"><span class="lyrics-glyph" aria-hidden="true">词</span></button>
        </div>
    </div>
    <div class="expand-panel" id="expand-panel">
        <div class="ep-lyrics" id="ep-lyrics">
            <div class="ep-lyric-line prev" id="ep-lyric-prev"></div>
            <div class="ep-lyric-trans" id="ep-trans-prev"></div>
            <div class="ep-lyric-line current" id="ep-lyric-cur"></div>
            <div class="ep-lyric-trans" id="ep-trans-cur"></div>
            <div class="ep-lyric-line next" id="ep-lyric-next"></div>
            <div class="ep-lyric-trans" id="ep-trans-next"></div>
            <div class="ep-eq" id="ep-eq">
                <div class="ep-eq-header"><span>均衡器 | Equalizer</span><button class="ep-eq-close" id="ep-eq-close">&times;</button></div>
                <div class="ep-eq-bands" id="ep-eq-bands"></div>
                <div class="ep-eq-footer">
                    <div class="ep-eq-presets">
                        <select class="ep-eq-preset-select" id="ep-eq-preset-select" title="EQ 预设"></select>
                        <button class="ep-eq-preset-btn" id="ep-eq-preset-load" title="加载预设">加载</button>
                        <button class="ep-eq-preset-btn" id="ep-eq-preset-save" title="保存预设">保存</button>
                    </div>
                    <button class="ep-eq-reset" id="ep-eq-reset">重置</button>
                </div>
            </div>
            <div class="ep-playlist" id="ep-playlist">
                <div class="ep-playlist-header"><span>播放列表 | Playlist</span><button class="ep-playlist-close" id="ep-playlist-close">&times;</button></div>
                <div class="ep-playlist-list" id="ep-playlist-list"></div>
            </div>
        </div>
        <div class="ep-controls">
            <button class="ep-ctrl-btn" id="ep-prev-btn" title="上一曲"><svg viewBox="0 0 24 24"><path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z" fill="var(--mini-accent)"/></svg></button>
            <div class="ep-progress-wrap">
                <span class="ep-time" id="ep-time-cur">0:00</span>
                <div class="ep-progress-bar" id="ep-progress-bar"><div class="ep-progress-fill" id="ep-progress-fill"></div></div>
                <span class="ep-time" id="ep-time-dur">0:00</span>
            </div>
            <button class="ep-ctrl-btn" id="ep-next-btn" title="下一曲"><svg viewBox="0 0 24 24"><path d="M16 18h2V6h-2v12zM6 18l8.5-6L6 6v12z" fill="var(--mini-accent)"/></svg></button>
            <button class="ep-list-btn" id="ep-list-btn" title="播放列表"><svg viewBox="0 0 24 24"><path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z" fill="var(--mini-accent)"/></svg></button>
        </div>
    </div>
    <audio id="bluedream-player-audio" preload="none" style="display:none"></audio>
    `;
    const wrap = document.createElement('div');
    wrap.innerHTML = musicHtml;
    blogPlayerHost.appendChild(wrap);
})();

const DEFAULT_COVER_DATA_URL = 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#559feaff"/><stop offset="1" stop-color="#205c9bff"/></linearGradient></defs><rect width="200" height="200" rx="100" fill="url(#g)"/></svg>');

const MUSIC_PLAYER_CONFIG = (() => {
    const cfg = window.MUSIC_PLAYER_CONFIG || {};
    const blogTracks = JSON.parse(blogPlayerHost.dataset.tracks || '[]');
    return {
        blogTracks,
        musicDir: typeof cfg.musicDir === 'string' ? cfg.musicDir : './music/',
        files: Array.isArray(cfg.files) ? cfg.files : [],
        playlists: Array.isArray(cfg.playlists) ? cfg.playlists : [],
        playFilesFirst: cfg.playFilesFirst === true,
        loopCurrentList: cfg.loopCurrentList === true,
        defaultCover: typeof cfg.defaultCover === 'string' ? cfg.defaultCover : DEFAULT_COVER_DATA_URL,
        autoLoadEqPreset: cfg.autoLoadEqPreset === true,
        autoLoadEqPresetId: typeof cfg.autoLoadEqPresetId === 'string' ? cfg.autoLoadEqPresetId : ''
    };
})();

const PLAYLIST_MUSIC_ICON = '<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"/><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/><g id="SVGRepo_iconCarrier"><g fill="var(--mini-accent)"><path d="m 8 1 c -1.644531 0 -3 1.355469 -3 3 v 4.34375 c -0.457031 -0.21875 -0.964844 -0.34375 -1.5 -0.34375 c -1.921875 0 -3.5 1.578125 -3.5 3.5 s 1.578125 3.5 3.5 3.5 c 1.914062 0 3.492188 -1.570312 3.5 -3.480469 c 0 -0.007812 0 -0.011719 0 -0.019531 v -7.5 c 0 -0.5625 0.4375 -1 1 -1 h 4 c 0.5625 0 1 0.4375 1 1 v 4.34375 c -0.457031 -0.21875 -0.964844 -0.34375 -1.5 -0.34375 c -1.921875 0 -3.5 1.578125 -3.5 3.5 s 1.578125 3.5 3.5 3.5 s 3.5 -1.578125 3.5 -3.5 v -7.5 c 0 -1.644531 -1.355469 -3 -3 -3 z m -4.5 9 c 0.839844 0 1.5 0.660156 1.5 1.5 v 0.015625 c -0.007812 0.832031 -0.664062 1.484375 -1.5 1.484375 c -0.839844 0 -1.5 -0.660156 -1.5 -1.5 s 0.660156 -1.5 1.5 -1.5 z m 8 0 c 0.839844 0 1.5 0.660156 1.5 1.5 s -0.660156 1.5 -1.5 1.5 s -1.5 -0.660156 -1.5 -1.5 s 0.660156 -1.5 1.5 -1.5 z m 0 0" fill="var(--mini-accent)"/></g></g></svg>';
const PLAYLIST_FOLDER_ICON = '<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"/><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/><g id="SVGRepo_iconCarrier"><g fill="var(--mini-accent)"><path d="m 3 1 c -1.644531 0 -3 1.355469 -3 3 v 8 c 0 1.644531 1.355469 3 3 3 h 8.882812 c 0.832032 0 1.578126 -0.402344 2.054688 -0.9375 c 0.472656 -0.53125 0.738281 -1.167969 0.910156 -1.800781 l 0.972656 -2.609375 c 0.390626 -1.449219 -0.09375 -2.652344 -0.820312 -3.167969 c -0.484375 -0.34375 -0.714844 -0.292969 -1 -0.324219 v -1.160156 c 0 -0.855469 -0.558594 -1.589844 -1.09375 -1.828125 c -0.53125 -0.238281 -1.011719 -0.167969 -1.011719 -0.167969 l 0.105469 -0.003906 h -3.585938 l -1.707031 -1.707031 c -0.1875 -0.1875 -0.441406 -0.292969 -0.707031 -0.292969 z m 0 2 h 2.585938 l 1.707031 1.707031 c 0.1875 0.1875 0.441406 0.292969 0.707031 0.292969 h 4 c 0.035156 0 0.070312 -0.003906 0.105469 -0.007812 c 0 0 0.019531 0.019531 -0.011719 0.003906 c -0.035156 -0.011719 -0.09375 -0.25 -0.09375 0.003906 v 2 c 0 0.550781 0.449219 1 1 1 c 1 0 1.046875 0.703125 0.886719 1.128906 l -0.972657 2.609375 c -0.117187 0.4375 -0.296874 0.800781 -0.472656 0.996094 c -0.175781 0.199219 -0.285156 0.265625 -0.558594 0.265625 h -8.882812 c -0.570312 0 -1 -0.429688 -1 -1 v -8 c 0 -0.570312 0.46875 -0.792969 1 -1 z m 0 0"/><path d="m 7 6 l 0.042969 0.003906 c -0.914063 -0.042968 -1.75 0.390625 -2.195313 0.96875 c -0.710937 1.222656 -1.15625 2.277344 -1.800781 3.71875 c -0.171875 0.523438 0.117187 1.089844 0.640625 1.261719 c 0.527344 0.171875 1.09375 -0.117187 1.261719 -0.640625 c 0.488281 -1.011719 0.921875 -1.816406 1.339843 -2.808594 c 0.210938 -0.503906 0.703126 -0.492187 0.898438 -0.503906 h 5.8125 c 0.550781 0 1 -0.449219 1 -1 s -0.449219 -1 -1 -1 z m 0 0"/></g></g></svg>';
const PLAYLIST_BACK_ICON = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 18L9 12L15 6" stroke="#888" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function ensureTrailingSlash(p) {
    if (!p) return './';
    return p.endsWith('/') ? p : (p + '/');
}

function getFileStem(filename) {
    const base = (filename || '').split('/').pop();
    const idx = base.lastIndexOf('.');
    return idx > 0 ? base.slice(0, idx) : base;
}

function toAbsoluteUrl(url) {
    try {
        return new URL(url, window.location.href).href;
    } catch {
        return url;
    }
}

function _readU32LE(view, offset) {
    return (view.getUint8(offset) | (view.getUint8(offset + 1) << 8) | (view.getUint8(offset + 2) << 16) | (view.getUint8(offset + 3) << 24)) >>> 0;
}

function _readU24BE(view, offset) {
    return (view.getUint8(offset) << 16) | (view.getUint8(offset + 1) << 8) | view.getUint8(offset + 2);
}

function _parseFlacVorbisComments(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    if (view.byteLength < 8) return null;
    const header = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
    if (header !== 'fLaC') return null;
    let offset = 4;
    const td = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;
    while (offset + 4 <= view.byteLength) {
        const blockHeader = view.getUint8(offset);
        const isLast = (blockHeader & 0x80) !== 0;
        const blockType = blockHeader & 0x7F;
        const blockSize = _readU24BE(view, offset + 1);
        offset += 4;
        if (offset + blockSize > view.byteLength) return null;
        if (blockType === 4) {
            let p = offset;
            if (p + 4 > offset + blockSize) break;
            const vendorLen = _readU32LE(view, p);
            p += 4 + vendorLen;
            if (p + 4 > offset + blockSize) break;
            const count = _readU32LE(view, p);
            p += 4;
            const out = {};
            for (let i = 0; i < count; i++) {
                if (p + 4 > offset + blockSize) break;
                const len = _readU32LE(view, p);
                p += 4;
                if (p + len > offset + blockSize) break;
                const bytes = new Uint8Array(arrayBuffer, p, len);
                const s = td ? td.decode(bytes) : String.fromCharCode.apply(null, Array.from(bytes));
                const eq = s.indexOf('=');
                if (eq > 0) {
                    const k = s.slice(0, eq).trim();
                    const v = s.slice(eq + 1);
                    if (k) out[k.toLowerCase()] = v;
                }
                p += len;
            }
            return out;
        }
        offset += blockSize;
        if (isLast) break;
    }
    return null;
}

function _loadFlacVorbisCommentsFromUrl(url) {
    return fetch(url).then((r) => {
        if (!r.ok) throw new Error('fetch failed');
        return r.arrayBuffer();
    }).then(_parseFlacVorbisComments);
}

function loadJsMediaTags() {
    return import('jsmediatags/dist/jsmediatags.min.js').then((module) => module.default || module);
}

function pictureToObjectUrl(picture) {
    if (!picture || !picture.data || !picture.format) return null;
    const mime = String(picture.format).replace(/\0/g, '').trim();
    const bytes = new Uint8Array(picture.data);
    const blob = new Blob([bytes], { type: mime || 'application/octet-stream' });
    return URL.createObjectURL(blob);
}

const playlists = (() => {
    const raw = MUSIC_PLAYER_CONFIG.playlists || [];
    return raw.map((pl, idx) => ({
        id: pl.id || ('playlist_' + idx),
        name: pl.name || ('歌单 ' + (idx + 1)),
        files: Array.isArray(pl.files) ? pl.files : []
    }));
})();

const songs = (() => {
    if (MUSIC_PLAYER_CONFIG.blogTracks.length) {
        return MUSIC_PLAYER_CONFIG.blogTracks.map((track) => ({
            title: [track.title, track.artist].filter(Boolean).join(' · '),
            cover: track.cover || MUSIC_PLAYER_CONFIG.defaultCover,
            src: track.src,
            _encodedSrc: toAbsoluteUrl(track.src),
            lyric: track.lyrics || '',
            lyricFile: track.lyricFile,
            _lyricLoaded: !track.lyricFile || Boolean(track.lyrics),
            _explicitTitle: Boolean(track.title),
            _explicitCover: Boolean(track.cover),
            _metaLoaded: Boolean(track.skipId3),
            _metaLoading: false,
            _coverObjectUrl: null,
            _file: track.src,
            _playlistId: track.playlistId || null,
        }));
    }

    const dir = ensureTrailingSlash(MUSIC_PLAYER_CONFIG.musicDir);
    const configFiles = MUSIC_PLAYER_CONFIG.files || [];
    const playFilesFirst = MUSIC_PLAYER_CONFIG.playFilesFirst;
    
    const allPlaylistFiles = new Set();
    for (const pl of playlists) {
        for (const f of pl.files) allPlaylistFiles.add(f);
    }
    
    const looseFiles = configFiles.filter(f => !allPlaylistFiles.has(f));
    
    const makeSong = (file, playlistId) => {
        const src = dir + file;
        return {
            title: getFileStem(file),
            cover: MUSIC_PLAYER_CONFIG.defaultCover,
            src,
            _encodedSrc: encodeURI(src),
            lyric: '',
            _metaLoaded: false,
            _metaLoading: false,
            _coverObjectUrl: null,
            _file: file,
            _playlistId: playlistId
        };
    };
    
    const result = [];
    
    if (playFilesFirst) {
        for (const f of looseFiles) result.push(makeSong(f, null));
        for (const pl of playlists) {
            for (const f of pl.files) result.push(makeSong(f, pl.id));
        }
    } else {
        for (const pl of playlists) {
            for (const f of pl.files) result.push(makeSong(f, pl.id));
        }
        for (const f of looseFiles) result.push(makeSong(f, null));
    }
    
    return result;
})();

let currentLoopContext = null;
let loopContextActive = false;

function loadSongLyric(song) {
    if (!song.lyricFile || song.lyric || song._lyricRequest) {
        if (!song.lyricFile || song.lyric) song._lyricLoaded = true;
        return;
    }
    song._lyricRequest = fetch(song.lyricFile)
        .then((response) => response.ok ? response.text() : '')
        .then((text) => {
            song._lyricLoaded = true;
            if (text.trim()) song.lyric = text;
            if (songs[current] === song) refreshSongLyrics(song);
        })
        .catch(() => {
            song._lyricLoaded = true;
            if (songs[current] === song) emitLyricState();
        });
}

function loadSongMeta(idx) {
    const song = songs[idx];
    if (!song || song._metaLoaded || song._metaLoading) return;
    if (song._explicitTitle && song._explicitCover && song.lyric) return;
    song._metaLoading = true;
    loadJsMediaTags().then((jsmediatags) => {
        const readSrc = toAbsoluteUrl(song._encodedSrc || encodeURI(song.src));
        try {
            jsmediatags.read(readSrc, {
                onSuccess: function (tag) {
                    const tags = tag && tag.tags ? tag.tags : {};
                    if (tags.title && !song._explicitTitle) song.title = tags.title;
                    {
                        const lyricText = _extractLyricsFromTags(tags);
                        if (lyricText && !song.lyric) {
                            song.lyric = lyricText;
                        } else {
                            const file = String(song._file || song.src || '').toLowerCase();
                            if (file.endsWith('.flac')) {
                                _loadFlacVorbisCommentsFromUrl(readSrc).then((comments) => {
                                    if (!comments || song.lyric) return;
                                    const v = _extractLyricsFromTags(comments);
                                    if (typeof v === 'string' && v.trim()) {
                                        song.lyric = v;
                                        if (idx === current) refreshSongLyrics(song);
                                    }
                                }).catch(() => {});
                            }
                        }
                    }
                    if (tags.picture && !song._explicitCover) {
                        const url = pictureToObjectUrl(tags.picture);
                        if (url) {
                            if (song._coverObjectUrl) URL.revokeObjectURL(song._coverObjectUrl);
                            song._coverObjectUrl = url;
                            song.cover = url;
                        }
                    }
                    song._metaLoaded = true;
                    song._metaLoading = false;
                    if (idx === current) {
                        setSongTitleText(song.title || '加载中...');
                        showAlbumCover(song);
                        if (song.lyric) refreshSongLyrics(song);
                    }
                },
                onError: function (error) {
                    console.error('Tags load failed:', song.src, error);
                    song._metaLoaded = true;
                    song._metaLoading = false;
                }
            });
        } catch (e) {
            console.error('jsmediatags.read threw:', song.src, e);
            song._metaLoaded = true;
            song._metaLoading = false;
        }
    }).catch(() => {
        song._metaLoaded = true;
        song._metaLoading = false;
    });
}

function _normalizeLyricsValue(v) {
    if (!v) return '';
    if (typeof v === 'string') return v;
    if (Array.isArray(v)) {
        for (const item of v) {
            const s = _normalizeLyricsValue(item);
            if (s && s.trim()) return s;
        }
        return '';
    }
    if (typeof v === 'object') {
        if (typeof v.text === 'string') return v.text;
        if (typeof v.lyrics === 'string') return v.lyrics;
        if (typeof v.value === 'string') return v.value;
    }
    return '';
}

function _extractLyricsFromTags(tags) {
    if (!tags) return '';
    const lyricKeys = ['lyrics', 'unsyncedlyrics', 'lrc', 'lyric', 'syncedlyrics'];
    for (const k of lyricKeys) {
        const s = _normalizeLyricsValue(tags[k]);
        if (s && s.trim()) return s;
    }
    for (const k of lyricKeys) {
        const s = _normalizeLyricsValue(tags[String(k).toUpperCase()]);
        if (s && s.trim()) return s;
    }
    return '';
}

function stopLyricInertia() {
    if (lyricInertiaTimer) {
        cancelAnimationFrame(lyricInertiaTimer);
        lyricInertiaTimer = null;
    }
}

function applyLyricScrollDelta(diffPx) {
    if (!lyricArr.length) return false;
    lyricTouchLineDelta += diffPx;
    const pxPerLine = 18;
    let steps = 0;
    while (lyricTouchLineDelta >= pxPerLine) {
        steps -= 1;
        lyricTouchLineDelta -= pxPerLine;
    }
    while (lyricTouchLineDelta <= -pxPerLine) {
        steps += 1;
        lyricTouchLineDelta += pxPerLine;
    }
    if (!steps) return false;
    const target = Math.max(0, Math.min(lyricArr.length - 1, lyricViewIndex + steps));
    if (target === lyricViewIndex) return false;
    const direction = target > lyricViewIndex ? 'up' : (target < lyricViewIndex ? 'down' : 'none');
    lyricViewIndex = target;
    updateExpandedLyrics(lyricViewIndex, {
        direction,
        fast: true
    });
    return true;
}

function startLyricInertia(initialVelocity) {
    stopLyricInertia();
    let velocity = initialVelocity;
    const tick = () => {
        velocity *= 0.92;
        if (Math.abs(velocity) < 0.35) {
            stopLyricInertia();
            if (lyricHovering) {
                epLyrics.classList.add('ep-hovering');
                scrollLyricViewTo(lyricViewIndex, { fast: true });
                armLyricBrowseIdleReset();
            }
            return;
        }
        const moved = applyLyricScrollDelta(velocity);
        if (moved) armLyricBrowseIdleReset();
        lyricInertiaTimer = requestAnimationFrame(tick);
    };
    lyricInertiaTimer = requestAnimationFrame(tick);
}

const music = document.querySelector('.music');
const playBtn = document.querySelector('.play-btn');
const musicImg = document.querySelector('.music-img');
const songTitle = document.querySelector('.song-title');
const songLyric = document.querySelector('.song-lyric');
const expandBtn = document.querySelector('.expand-btn');
const audio = document.getElementById('bluedream-player-audio');
const musicBox = document.querySelector('.music-box');
const noteIcon = document.querySelector('.note-icon');
const musicToggleBtn = document.querySelector('.music-toggle-btn');

if (audio) {
    try {
        audio.crossOrigin = 'anonymous';
        audio.setAttribute('crossorigin', 'anonymous');
    } catch {}
}

const lockBtn = document.querySelector('.lock-btn');
const expandPanel = document.getElementById('expand-panel');
const epLyrics = document.getElementById('ep-lyrics');
const epLyricPrev = document.getElementById('ep-lyric-prev');
const epTransPrev = document.getElementById('ep-trans-prev');
const epLyricCur = document.getElementById('ep-lyric-cur');
const epTransCur = document.getElementById('ep-trans-cur');
const epLyricNext = document.getElementById('ep-lyric-next');
const epTransNext = document.getElementById('ep-trans-next');
const epPrevBtn = document.getElementById('ep-prev-btn');
const epNextBtn = document.getElementById('ep-next-btn');
const epProgressBar = document.getElementById('ep-progress-bar');
const epProgressFill = document.getElementById('ep-progress-fill');
const epTimeCur = document.getElementById('ep-time-cur');
const epTimeDur = document.getElementById('ep-time-dur');
const epListBtn = document.getElementById('ep-list-btn');
const epPlaylist = document.getElementById('ep-playlist');
const epPlaylistClose = document.getElementById('ep-playlist-close');
const epPlaylistList = document.getElementById('ep-playlist-list');
const epEq = document.getElementById('ep-eq');
const epEqClose = document.getElementById('ep-eq-close');
const epEqBands = document.getElementById('ep-eq-bands');
const epEqPresetSelect = document.getElementById('ep-eq-preset-select');
const epEqPresetLoad = document.getElementById('ep-eq-preset-load');
const epEqPresetSave = document.getElementById('ep-eq-preset-save');
const epEqReset = document.getElementById('ep-eq-reset');

let currentPlaylistView = null;
let current = 0, playing = false, lyricArr = [], lyricIndex = 0;
let isLocked = false;
let mobileExpanded = false; // 移动端展开状态
let audioLoadedIndex = null; // 记录已加载的歌曲索引
let panelOpen = false; // 展开面板状态
let hasTranslation = false; // 歌词是否含翻译
let translationEnabled = true; // 是否显示翻译
let playMode = 'list'; // list/single/shuffle
let petDragHoverActive = false;
let petPerchedActive = false;
let _petSavedMobileExpanded = null;

function isPanelEffectivelyOpen() {
    return Boolean(panelOpen || petDragHoverActive || petPerchedActive);
}

let _songTitleScrollTimer = null;
function updateSongTitleScroll() {
    if (_songTitleScrollTimer) { clearTimeout(_songTitleScrollTimer); _songTitleScrollTimer = null; }
    _songTitleScrollTimer = setTimeout(() => {
        _songTitleScrollTimer = null;
        songTitle.classList.remove('scrolling');
        const text = typeof songTitle.dataset.baseText === 'string' ? songTitle.dataset.baseText : (songTitle.textContent || '');
        songTitle.textContent = text;
        if (songs.length && text && songTitle.scrollWidth > songTitle.clientWidth) {
            const duration = Math.max(4, text.length * 0.4);
            songTitle.style.setProperty('--song-title-duration', duration + 's');
            songTitle.innerHTML = '';
            const inner = document.createElement('span');
            inner.className = 'song-title-inner';
            inner.textContent = text + '\u00a0\u00a0\u00a0\u00a0\u00a0' + text + '\u00a0\u00a0\u00a0\u00a0\u00a0';
            songTitle.appendChild(inner);
            songTitle.classList.add('scrolling');
        }
    }, 350);
}

function setSongTitleText(text) {
    const t = typeof text === 'string' ? text : String(text || '');
    songTitle.classList.remove('scrolling');
    songTitle.dataset.baseText = t;
    songTitle.textContent = t;
    updateSongTitleScroll();
}

music.addEventListener('transitionend', (event) => {
    if (event.target === music && event.propertyName === 'width') updateSongTitleScroll();
});

let _epTooltipEl = null;
let _epTooltipTarget = null;
let _epTooltipRestoreTitle = '';

function _getOrCreateEPTooltip() {
    if (_epTooltipEl) return _epTooltipEl;
    const el = document.createElement('div');
    el.className = 'ep-tooltip';
    el.setAttribute('role', 'tooltip');
    el.style.left = '-9999px';
    el.style.top = '-9999px';
    document.body.appendChild(el);
    _epTooltipEl = el;

    window.addEventListener('scroll', () => hideEPTooltip(), true);
    window.addEventListener('resize', () => hideEPTooltip(), true);
    document.addEventListener('mousedown', () => hideEPTooltip(), true);
    return el;
}

function _positionEPTooltipForTarget(target) {
    const tip = _epTooltipEl;
    if (!tip || !target) return;
    const rect = target.getBoundingClientRect();
    const margin = 10;
    const arrowGap = 10;

    tip.classList.remove('place-bottom');
    tip.style.left = '-9999px';
    tip.style.top = '-9999px';

    const tipRect = tip.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;

    let left = rect.left + (rect.width / 2) - (tipRect.width / 2);
    left = Math.max(margin, Math.min(vw - margin - tipRect.width, left));

    let top = rect.top - tipRect.height - arrowGap;
    let placeBottom = false;
    if (top < margin) {
        placeBottom = true;
        top = rect.bottom + arrowGap;
        if (top + tipRect.height > vh - margin) {
            top = Math.max(margin, Math.min(vh - margin - tipRect.height, top));
        }
    }
    if (placeBottom) tip.classList.add('place-bottom');

    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
}

function showEPTooltip(target, text) {
    if (!target) return;
    if (typeof isMobile === 'function' && isMobile()) return;
    const tip = _getOrCreateEPTooltip();
    const t = String(text || '').trim();
    if (!t) return;

    if (_epTooltipTarget !== target) {
        _epTooltipTarget = target;
        _epTooltipRestoreTitle = typeof target.title === 'string' ? target.title : '';
        try { target.title = ''; } catch {}
    }

    tip.textContent = t;
    tip.classList.add('show');
    _positionEPTooltipForTarget(target);
}

function hideEPTooltip() {
    const tip = _epTooltipEl;
    if (tip) tip.classList.remove('show');
    if (_epTooltipTarget) {
        try { _epTooltipTarget.title = _epTooltipRestoreTitle || _epTooltipTarget.title; } catch {}
    }
    _epTooltipTarget = null;
    _epTooltipRestoreTitle = '';
}

function bindEPTooltip(el, getText) {
    if (!el) return;
    const onEnter = () => {
        const text = typeof getText === 'function' ? getText() : String(getText || '');
        showEPTooltip(el, text);
    };
    const onLeave = () => hideEPTooltip();
    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);
    el.addEventListener('blur', onLeave);
}

bindEPTooltip(playBtn, () => {
    if (typeof isAudioLoading !== 'undefined' && isAudioLoading) return '加载中';
    return audio && audio.paused ? '播放' : '暂停';
});
bindEPTooltip(expandBtn, () => (panelOpen ? '收起歌词' : '展开歌词'));
bindEPTooltip(epPrevBtn, () => '上一曲');
bindEPTooltip(epNextBtn, () => '下一曲');
bindEPTooltip(epListBtn, () => (epPlaylist && epPlaylist.classList.contains('show') ? '关闭播放列表' : '播放列表'));
bindEPTooltip(lockBtn, () => (isLocked ? '解锁播放器' : '锁定播放器'));
bindEPTooltip(epPlaylistClose, () => '关闭播放列表');
bindEPTooltip(epEqClose, () => '关闭 EQ 面板');
bindEPTooltip(epEqPresetSelect, () => '选择 EQ 预设');
bindEPTooltip(epEqPresetLoad, () => '加载预设');
bindEPTooltip(epEqPresetSave, () => {
    const label = (epEqPresetSave && (epEqPresetSave.textContent || epEqPresetSave.innerText)) ? (epEqPresetSave.textContent || epEqPresetSave.innerText) : '';
    const t = String(label || '').trim();
    if (t) return t === '删除' ? '删除当前自定义预设' : '保存当前 EQ 配置';
    return '保存/删除预设';
});
bindEPTooltip(epEqReset, () => '重置均衡器');

let _audioCtx = null;
let _mediaElSource = null;
let _eqFilters = null;
const _eqFreqs = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
let _eqGains = new Array(_eqFreqs.length).fill(0);

function _formatEqFreqLabel(hz) {
    if (!hz || !isFinite(hz)) return '';
    if (hz >= 1000) {
        const k = hz / 1000;
        return (k % 1 === 0 ? String(k) : k.toFixed(1)) + 'k';
    }
    return String(hz);
}

function initAudioEQ() {
    if (_audioCtx && _mediaElSource && _eqFilters) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!_audioCtx) _audioCtx = new Ctx();
    if (!_mediaElSource) {
        try {
            _mediaElSource = _audioCtx.createMediaElementSource(audio);
        } catch {
            return;
        }
    }
    if (!_eqFilters) {
        _eqFilters = _eqFreqs.map((f, i) => {
            const biq = _audioCtx.createBiquadFilter();
            biq.type = 'peaking';
            biq.frequency.value = f;
            biq.Q.value = 1.0;
            biq.gain.value = _eqGains[i] || 0;
            return biq;
        });

        let node = _mediaElSource;
        for (const f of _eqFilters) {
            node.connect(f);
            node = f;
        }
        node.connect(_audioCtx.destination);
    }
}

function setEQBandGain(index, gainDb) {
    const i = Number(index);
    if (!Number.isFinite(i) || i < 0 || i >= _eqFreqs.length) return;
    const v = Math.max(-12, Math.min(12, Number(gainDb) || 0));
    _eqGains[i] = v;
    if (_eqFilters && _eqFilters[i]) _eqFilters[i].gain.value = v;
}

function resetEQ() {
    for (let i = 0; i < _eqFreqs.length; i++) {
        setEQBandGain(i, 0);
    }
    syncEQPanelValues();
}

function buildEQPanel() {
    if (!epEqBands) return;
    if (epEqBands.dataset.built === '1') return;
    epEqBands.dataset.built = '1';
    epEqBands.innerHTML = '';
    for (let i = 0; i < _eqFreqs.length; i++) {
        const band = document.createElement('div');
        band.className = 'ep-eq-band';
        band.innerHTML = `
            <div class="ep-eq-label">${_formatEqFreqLabel(_eqFreqs[i])}</div>
            <input class="ep-eq-slider" type="range" min="-12" max="12" step="0.5" value="0" data-band="${i}" />
            <div class="ep-eq-value" data-band-value="${i}">0</div>
        `;
        const slider = band.querySelector('.ep-eq-slider');
        const valueEl = band.querySelector('.ep-eq-value');
        if (slider) {
            slider.addEventListener('input', () => {
                const idx = Number(slider.dataset.band);
                const v = Number(slider.value);
                if (valueEl) valueEl.textContent = (v > 0 ? '+' : '') + String(v);
                initAudioEQ();
                if (_audioCtx && _audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
                setEQBandGain(idx, v);
            });
        }
        epEqBands.appendChild(band);
    }
    syncEQPanelValues();
}

function syncEQPanelValues() {
    if (!epEqBands) return;
    const sliders = epEqBands.querySelectorAll('.ep-eq-slider');
    sliders.forEach((s) => {
        const idx = Number(s.dataset.band);
        const v = _eqGains[idx] || 0;
        s.value = String(v);
        const valueEl = epEqBands.querySelector(`[data-band-value="${idx}"]`);
        if (valueEl) valueEl.textContent = (v > 0 ? '+' : '') + String(v);
    });
}

function openEQPanel() {
    buildEQPanel();
    if (!panelOpen) togglePanel();
    if (epPlaylist) epPlaylist.classList.remove('show');
    if (epEq) epEq.classList.add('show');
    _collapsedOverlayState = 'eq';
    updatePanelLayout();
}

function closeEQPanel() {
    if (epEq) epEq.classList.remove('show');
    if (_collapsedOverlayState === 'eq') _collapsedOverlayState = null;
    updatePanelLayout();
}

// 事件处理函数引用，便于移除监听
let desktopHoverHandlers = {
    mouseenter: null,
    mouseleave: null,
    boxMouseenter: null,
    boxMouseleave: null
};
let lockBtnHandler = null;
let _panelOpenBeforeLeave = false;
let _hoverAnimTimer = null;
let _mobileToggleAnimating = false;
let _wasMobile = null;
let _resizeAnimTimer = null;
let _expandClickGuard = false;
let _collapsedOverlayState = null;
let lyricSeekTimer = null;
let lyricSeekAnimating = false;
let lyricViewIndex = 0;
let lyricViewTimer = null;
let lyricHovering = false;

function rememberCollapsedOverlayState() {
    const playlistOpen = !!(epPlaylist && epPlaylist.classList.contains('show'));
    const eqOpen = !!(epEq && epEq.classList.contains('show'));
    if (eqOpen) {
        _collapsedOverlayState = 'eq';
        return;
    }
    if (playlistOpen) {
        _collapsedOverlayState = 'playlist';
        return;
    }
    _collapsedOverlayState = null;
}

function restoreCollapsedOverlayState() {
    if (!_collapsedOverlayState) return;
    if (_collapsedOverlayState === 'eq') {
        if (epPlaylist) epPlaylist.classList.remove('show');
        if (epEq) epEq.classList.add('show');
    } else if (_collapsedOverlayState === 'playlist') {
        if (epEq) epEq.classList.remove('show');
        if (epPlaylist) epPlaylist.classList.add('show');
    }
}

let lyricWheelDelta = 0;
let lyricWheelVelocity = 0;
let lyricWheelLastTs = 0;
let lyricWheelStopTimer = null;
let lyricTouchY = null;
let lyricTouchLineDelta = 0;
let lyricTouchVelocity = 0;
let lyricTouchLastTs = 0;
let lyricInertiaTimer = null;
let lyricBrowseIdleTimer = null;
let hoveredPlaylistIndex = -1;

function clearLyricBrowseIdleTimer() {
    if (lyricBrowseIdleTimer) {
        clearTimeout(lyricBrowseIdleTimer);
        lyricBrowseIdleTimer = null;
    }
}

function armLyricBrowseIdleReset() {
    clearLyricBrowseIdleTimer();
    if (!lyricHovering) return;
    if (!lyricArr.length) return;
    if (lyricViewIndex === lyricIndex) return;
    lyricBrowseIdleTimer = setTimeout(() => {
        if (!lyricHovering) return;
        lyricHovering = false;
        lyricWheelDelta = 0;
        lyricWheelVelocity = 0;
        lyricWheelLastTs = 0;
        if (lyricWheelStopTimer) {
            clearTimeout(lyricWheelStopTimer);
            lyricWheelStopTimer = null;
        }
        lyricTouchY = null;
        lyricTouchLineDelta = 0;
        lyricTouchVelocity = 0;
        lyricTouchLastTs = 0;
        if (epLyrics) epLyrics.classList.remove('ep-hovering');
        scrollLyricViewTo(lyricIndex, { fast: true });
    }, 5000);
}

function parseLyric(lrc) {
    const raw = [];
    const text = lrc || '';
    const offset = Number(text.match(/\[offset:\s*([+-]?\d+)\]/i)?.[1] || 0);
    const timestamp = /\[(\d+):([0-5]?\d)(?:[.:](\d{1,3}))?\]/g;
    for (const line of text.split(/\r?\n/)) {
        const lyric = line.replace(timestamp, '').trim() || '♪';
        for (const [, minutes, seconds, fraction = ''] of line.matchAll(timestamp)) {
            const millis = Number(minutes) * 60000 + Number(seconds) * 1000 +
                Number(fraction.padEnd(3, '0')) + offset;
            raw.push({ time: millis / 1000, text: lyric });
        }
    }
    raw.sort((a, b) => a.time - b.time);

    hasTranslation = false;
    const result = [];
    for (const line of raw) {
        const previous = result[result.length - 1];
        if (previous && previous.time === line.time) {
            previous.trans = previous.trans ? previous.trans + '\n' + line.text : line.text;
            hasTranslation = true;
        } else {
            result.push({ ...line, trans: '' });
        }
    }
    updatePanelLayout();
    return result;
}

function refreshSongLyrics(song) {
    lyricArr = parseLyric(song.lyric);
    lyricIndex = 0;
    lyricViewIndex = 0;
    updateLyric(audio.currentTime, true);
    emitLyricState();
}

function isPureMusicSong(song, parsedLines) {
    const rawText = String(song?.lyric || '').trim();
    const pureRe = /纯音乐\s*[，,、\s]*请欣赏|没有填词的纯音乐|^纯音乐$|^instrumental$/i;
    if (pureRe.test(rawText)) return true;
    const lines = Array.isArray(parsedLines) ? parsedLines : [];
    if (!lines.length) return true;
    let hasLyricContent = false;
    for (const item of lines) {
        const text = String(item?.text || '').trim();
        if (!text) continue;
        if (pureRe.test(text)) return true;
        if (/^[♪♫♬🎶\s.~～…-]+$/.test(text)) continue;
        hasLyricContent = true;
    }
    return !hasLyricContent;
}

function getCurrentLyricState() {
    const song = songs[current];
    const playingNow = Boolean(audio && !audio.paused && !audio.ended);
    const pureMusic = isPureMusicSong(song, lyricArr);
    const cur = lyricArr[lyricIndex];
    const rawLine = cur ? String(cur.text || '').trim() : '';
    const symbolOnly = !rawLine || /^[♪♫♬🎶\s.~～…-]+$/.test(rawLine);
    const line = pureMusic || symbolOnly ? '🎶' : rawLine;
    const trans = !pureMusic && !symbolOnly && isTranslationShown() && cur?.trans ? String(cur.trans).trim() : '';
    const hasDuration = Boolean(audio && audio.duration && isFinite(audio.duration) && audio.duration > 0);
    const progress = hasDuration ? Math.max(0, Math.min(1, audio.currentTime / audio.duration)) : 0;
    return {
        playing: playingNow,
        loading: Boolean(typeof isAudioLoading !== 'undefined' && isAudioLoading),
        pureMusic,
        line,
        trans,
        lineIndex: lyricIndex,
        progress,
        hasDuration,
        title: song?.title || '',
    };
}

function emitLyricState() {
    if (!blogPlayerHost) return;
    blogPlayerHost.dispatchEvent(new CustomEvent('bluedream:music-lyric', {
        detail: getCurrentLyricState(),
    }));
}

function getPlayModeLabel(mode) {
    if (mode === 'single') return '单曲循环';
    if (mode === 'shuffle') return '随机播放';
    return '列表循环';
}

function isTranslationShown() {
    return !!(translationEnabled && hasTranslation);
}

function updatePanelLayout() {
    if (!music || !expandPanel) return;
    if (!isPanelEffectivelyOpen()) {
        music.style.removeProperty('--music-panel-bottom');
        expandPanel.style.removeProperty('--expand-panel-height');
        if (epLyrics) epLyrics.classList.remove('overlay-open');
        return;
    }
    const playlistOpen = !!(epPlaylist && epPlaylist.classList.contains('show'));
    const eqOpen = !!(epEq && epEq.classList.contains('show'));
    if (epLyrics) epLyrics.classList.toggle('overlay-open', playlistOpen || eqOpen);
    let bottom;
    let height;
    if  (eqOpen) {
        bottom = '420px';
        height = '455px';
    }else if (playlistOpen) {
        bottom = '265px';
        height = '300px';
    } else if (petPerchedActive) {
        bottom = '106px';
        height = isMobile() ? '116px' : '134px';
    } else if (isTranslationShown()) {
        bottom = '220px';
        height = '250px';
    } else {
        bottom = '180px';
        height = '210px';
    }
    music.style.setProperty('--music-panel-bottom', bottom);
    expandPanel.style.setProperty('--expand-panel-height', height);
}

function updateMobilePanelVisibility() {
    if (!isMobile()) {
        expandPanel.classList.remove('mobile-show');
        return;
    }
    if (mobileExpanded) {
        expandPanel.classList.add('mobile-show');
    } else {
        expandPanel.classList.remove('mobile-show');
    }
}

function _checkPlayerAreaLeave() {
    if (_expandClickGuard) return;
    if (petDragHoverActive || petPerchedActive) return;
    const ctxMenu = document.getElementById('music-context-menu');
    if (music.matches(':hover, :focus-within') || expandPanel.matches(':hover, :focus-within') || (ctxMenu && ctxMenu.classList.contains('show') && ctxMenu.matches(':hover'))) return;
    showNoteIcon(true);
    music.classList.remove('hover-active');
    if (!isLocked) {
        if (panelOpen) {
            rememberCollapsedOverlayState();
            expandPanel.classList.remove('open');
            music.classList.remove('panel-open');
            expandBtn.classList.remove('active');
            expandBtn.title = '展开歌词';
            if (epPlaylist) epPlaylist.classList.remove('show');
            if (epEq) epEq.classList.remove('show');
        }
        music.style.width = '50px';
        music.style.background = 'rgba(255,255,255,0.35)';
    }
}

desktopHoverHandlers.mouseenter = function() {
    if (_expandClickGuard) return;
    if (isLocked) return;
    if (isMobile()) return;
    if (music.classList.contains('panel-open')) return;
    if (expandPanel.classList.contains('open')) return;
    if (expandPanel.classList.contains('mobile-show')) return;
    if (music.matches(':hover')) return;
    if (expandPanel.matches(':hover')) return;
    restoreCollapsedOverlayState();
    expandPanel.classList.add('open');
    music.classList.add('panel-open');
    expandBtn.classList.add('active');
    expandBtn.title = '收起歌词';
    updatePanelLayout();
    updateLyric(audio.currentTime || 0, true);
    music.style.width = '';
    music.style.background = '';
    music.classList.add('hover-active');
    showNoteIcon(false);
    updateSongTitleScroll();
};

desktopHoverHandlers.boxMouseenter = () => { 
    playBtn.style.display = 'flex'; 
    showNoteIcon(false); 
    updateSongTitleScroll();
};

desktopHoverHandlers.panelEnter = function() {
    if (_hoverAnimTimer) { clearTimeout(_hoverAnimTimer); _hoverAnimTimer = null; }
    if (!isLocked) {
        music.style.width = '296px';
        music.style.background = 'rgba(255,255,255,0.8)';
        music.classList.add('hover-active');
    }
    showNoteIcon(!musicBox.matches(':hover'));
    updateSongTitleScroll();
};

function updateLyric(currentTime, force) {
    if (lyricSeekAnimating && !force) return;
    if (!lyricArr.length) {
        if (songLyric.textContent !== '暂无歌词') songLyric.textContent = '暂无歌词';
        epLyricPrev.textContent = '';
        epTransPrev.textContent = '';
        epLyricCur.textContent = '暂无歌词';
        epTransCur.textContent = '';
        epLyricNext.textContent = '';
        epTransNext.textContent = '';
        if (force) emitLyricState();
        return;
    }
    // 二分查找定位歌词
    let left = 0, right = lyricArr.length - 1, idx = 0;
    while (left <= right) {
        const mid = (left + right) >> 1;
        if (lyricArr[mid].time <= currentTime) {
            idx = mid;
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    if (idx !== lyricIndex || force) {
        const prevIndex = lyricIndex;
        lyricIndex = idx;
        renderMiniLyric(idx);
        if (!lyricHovering) {
            lyricViewIndex = idx;
            updateExpandedLyrics(lyricViewIndex, {
                direction: idx > prevIndex ? 'up' : (idx < prevIndex ? 'down' : 'none'),
                fast: false
            });
        } else {
            updateExpandedLyrics(lyricViewIndex, { direction: 'none', fast: false });
        }
        emitLyricState();
    }
}

function renderMiniLyric(idx) {
    if (petPerchedActive) return;
    if (!lyricArr.length || !lyricArr[idx]) {
        songLyric.textContent = '...';
        return;
    }
    const lyricText = lyricArr[idx].text;
    songLyric.innerHTML = '';
    const animSpan = document.createElement('span');
    animSpan.className = 'song-lyric-anim';
    animSpan.style.maxWidth = '100%';
    animSpan.style.display = 'inline-block';
    animSpan.style.overflow = 'hidden';
    animSpan.style.textOverflow = 'ellipsis';
    animSpan.style.whiteSpace = 'nowrap';
    animSpan.textContent = lyricText;
    songLyric.appendChild(animSpan);
}

function updateExpandedLyrics(idx, options) {
    if (!lyricArr.length) return;
    idx = Math.max(0, Math.min(lyricArr.length - 1, idx));

    const opts = options || {};
    const prev = idx > 0 ? lyricArr[idx - 1] : null;
    const cur = lyricArr[idx];
    const next = idx < lyricArr.length - 1 ? lyricArr[idx + 1] : null;
    const centerIsCurrent = idx === lyricIndex;
    const showTrans = isTranslationShown();

    epLyricPrev.textContent = prev ? prev.text : '';
    epLyricPrev.dataset.lyricIdx = prev ? String(idx - 1) : '';
    epLyricPrev.className = 'ep-lyric-line prev';
    epTransPrev.textContent = (showTrans && prev && prev.trans) ? prev.trans : '';
    epTransPrev.dataset.lyricIdx = prev ? String(idx - 1) : '';
    epTransPrev.className = 'ep-lyric-trans';
    epTransPrev.style.display = (showTrans && prev && prev.trans) ? '' : 'none';

    epLyricCur.textContent = cur ? cur.text : '';
    epLyricCur.dataset.lyricIdx = cur ? String(idx) : '';
    epLyricCur.className = 'ep-lyric-line ' + (centerIsCurrent ? 'current' : 'selected');
    epLyricCur.classList.add('center-focus-bg');

    epTransCur.textContent = (showTrans && cur && cur.trans) ? cur.trans : '';
    epTransCur.dataset.lyricIdx = cur ? String(idx) : '';
    epTransCur.className = 'ep-lyric-trans';
    if (showTrans && cur && cur.trans) {
        epTransCur.classList.add(centerIsCurrent ? 'current-trans' : 'selected-trans');
        epTransCur.classList.add('center-focus-bg');
    }
    epTransCur.style.display = (showTrans && cur && cur.trans) ? '' : 'none';

    epLyricNext.textContent = next ? next.text : '';
    epLyricNext.dataset.lyricIdx = next ? String(idx + 1) : '';
    epLyricNext.className = 'ep-lyric-line next';
    epTransNext.textContent = (showTrans && next && next.trans) ? next.trans : '';
    epTransNext.dataset.lyricIdx = next ? String(idx + 1) : '';
    epTransNext.className = 'ep-lyric-trans';
    epTransNext.style.display = (showTrans && next && next.trans) ? '' : 'none';

    if (epLyrics) {
        epLyrics.classList.remove('ep-scroll-up', 'ep-scroll-down', 'ep-scroll-fast');
        if (!petPerchedActive && (opts.direction === 'up' || opts.direction === 'down')) {
            if (opts.fast) epLyrics.classList.add('ep-scroll-fast');
            // 触发重排，确保同名动画可重复执行
            void epLyrics.offsetWidth;
            epLyrics.classList.add(opts.direction === 'up' ? 'ep-scroll-up' : 'ep-scroll-down');
        }
    }
}

function findLyricIndexByTime(currentTime) {
    if (!lyricArr.length) return 0;
    let left = 0, right = lyricArr.length - 1, idx = 0;
    while (left <= right) {
        const mid = (left + right) >> 1;
        if (lyricArr[mid].time <= currentTime) {
            idx = mid;
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return idx;
}

function fastScrollLyricsTo(targetIdx) {
    if (!lyricArr.length) return;
    targetIdx = Math.max(0, Math.min(lyricArr.length - 1, targetIdx));

    if (lyricSeekTimer) {
        clearInterval(lyricSeekTimer);
        lyricSeekTimer = null;
    }
    if (targetIdx === lyricIndex) {
        lyricSeekAnimating = false;
        lyricViewIndex = lyricIndex;
        updateExpandedLyrics(lyricViewIndex, { direction: 'none', fast: true });
        return;
    }

    const startIdx = lyricIndex;
    const distance = Math.abs(targetIdx - startIdx);
    const duration = Math.min(900, Math.max(220, 120 + distance * 26));
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    let lastRenderedIdx = startIdx;
    const startedAt = performance.now();

    lyricSeekAnimating = true;
    lyricSeekTimer = setInterval(() => {
        const elapsed = performance.now() - startedAt;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeOutCubic(progress);
        let nextIdx = startIdx + Math.round((targetIdx - startIdx) * eased);
        nextIdx = Math.max(0, Math.min(lyricArr.length - 1, nextIdx));

        if (nextIdx !== lastRenderedIdx) {
            const goUp = nextIdx > lastRenderedIdx;
            lyricIndex = nextIdx;
            lyricViewIndex = lyricIndex;
            lastRenderedIdx = nextIdx;
            renderMiniLyric(lyricIndex);
            updateExpandedLyrics(lyricViewIndex, { direction: goUp ? 'up' : 'down', fast: true });
        }

        if (progress >= 1 || lyricIndex === targetIdx) {
            lyricIndex = targetIdx;
            lyricViewIndex = lyricIndex;
            renderMiniLyric(lyricIndex);
            updateExpandedLyrics(lyricViewIndex, {
                direction: targetIdx > startIdx ? 'up' : 'down',
                fast: true
            });
            clearInterval(lyricSeekTimer);
            lyricSeekTimer = null;
            lyricSeekAnimating = false;
        }
    }, 16);
}

function setImgRotate(rotate) {
    // 优化：避免重复设置动画
    if (rotate) {
        if (musicImg.style.animation !== 'img-rotate 2s linear infinite') {
            musicImg.style.animation = 'img-rotate 2s linear infinite';
        }
    } else {
        if (musicImg.style.animation !== 'none') {
            musicImg.style.animation = 'img-rotate-reset 0.4s linear 1';
            musicImg.addEventListener('animationend', function handler() {
                musicImg.style.animation = 'none';
                musicImg.style.transform = 'rotate(0deg)';
                musicImg.removeEventListener('animationend', handler);
            });
        }
    }
}

function setPlayBtn(paused, loading) {
    playBtn.innerHTML = '';
    if (loading) {
        // 显示加载动画（简单旋转圆圈）
        const loader = document.createElement('span');
        loader.style.display = 'inline-block';
        loader.style.width = '22px';
        loader.style.height = '22px';
        loader.style.border = '3px solid #fff';
        loader.style.borderTop = '3px solid var(--mini-accent)';
        loader.style.borderRadius = '50%';
        loader.style.animation = 'spin-loader 1s linear infinite';
        playBtn.style.background = 'rgba(126, 126, 126, 0.3)';
        playBtn.style.width = '52px';
        playBtn.style.height = '52px';
        playBtn.appendChild(loader);
        // 动画样式
        if (!document.getElementById('music-loader-style')) {
            const style = document.createElement('style');
            style.id = 'music-loader-style';
            style.setAttribute('data-swup-theme', '');
            style.textContent = `
            @keyframes spin-loader {
                0% { transform: rotate(0);}
                100% { transform: rotate(360deg);}
            }`;
            document.head.appendChild(style);
        }
        return;
    }
    if (paused) {
        const span = document.createElement('span');
        span.style.display = 'block';
        span.style.width = '0';
        span.style.height = '0';
        span.style.borderLeft = '12px solid #fff';
        span.style.borderTop = '8px solid transparent';
        span.style.borderBottom = '8px solid transparent';
        playBtn.style.background = '';
        playBtn.appendChild(span);
    } else {
        for (let i = 0; i < 2; i++) {
            const bar = document.createElement('span');
            bar.style.display = 'inline-block';
            bar.style.width = '4px';
            bar.style.height = '16px';
            bar.style.background = '#fff';
            bar.style.margin = '0 2px';
            bar.style.borderRadius = '2px';
            playBtn.style.background = '';
            playBtn.appendChild(bar);
        }
    }
}

function showAlbumCover(song) {
    const fallback = MUSIC_PLAYER_CONFIG.defaultCover;
    const cover = song?.cover || fallback;
    if (musicImg.getAttribute('src') !== cover) musicImg.src = cover;
    musicBox.classList.toggle('has-album-cover', cover !== fallback);
}

musicImg.addEventListener('error', () => showAlbumCover());

function setSong(idx) {
    if (lyricSeekTimer) {
        clearInterval(lyricSeekTimer);
        lyricSeekTimer = null;
    }
    lyricSeekAnimating = false;
    lyricHovering = false;
    lyricWheelDelta = 0;
    lyricWheelVelocity = 0;
    lyricWheelLastTs = 0;
    if (lyricWheelStopTimer) {
        clearTimeout(lyricWheelStopTimer);
        lyricWheelStopTimer = null;
    }
    lyricTouchY = null;
    lyricTouchLineDelta = 0;
    lyricTouchVelocity = 0;
    lyricTouchLastTs = 0;
    stopLyricInertia();
    if (epLyrics) epLyrics.classList.remove('ep-hovering');
    if (!songs.length) {
        current = 0;
        setSongTitleText('未配置音乐');
        showAlbumCover();
        audio.removeAttribute('src');
        audio.load();
        lyricArr = [];
        lyricIndex = 0;
        lyricViewIndex = 0;
        songLyric.textContent = '暂无歌词';
        setImgRotate(false);
        setPlayBtn(true, false);
        playing = false;
        audioLoadedIndex = null;
        return;
    }
    current = idx;
    const song = songs[current];
    setSongTitleText(song && song.title ? song.title : '加载中...');
    showAlbumCover(song);
    // audio.src = song.src; // 不再自动加载
    audio.removeAttribute('src'); // 移除src，防止自动加载
    audio.load();
    refreshSongLyrics(song);
    setImgRotate(false);
    setPlayBtn(true, false); // 修改：初始显示播放按钮，不显示加载动画
    playing = false;
    audioLoadedIndex = null;
    loadSongLyric(song);
    loadSongMeta(current);
}

function isMobile() { return window.innerWidth <= 600 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)); }

function updateMobileDeviceClass() {
    document.documentElement.classList.toggle('is-mobile-device', isMobile());
}

function setMobileMusicUI() {
    updateMobileDeviceClass();
    // 优化：统一解绑
    ['mouseenter', 'mouseleave'].forEach(evt => {
        if (desktopHoverHandlers[evt]) {
            music.removeEventListener(evt, desktopHoverHandlers[evt]);
            desktopHoverHandlers[evt] = null;
        }
    });
    ['boxMouseenter', 'boxMouseleave'].forEach(evt => {
        if (desktopHoverHandlers[evt]) {
            musicBox.removeEventListener(evt === 'boxMouseenter' ? 'mouseenter' : 'mouseleave', desktopHoverHandlers[evt]);
            desktopHoverHandlers[evt] = null;
        }
    });
    if (desktopHoverHandlers.panelEnter) {
        expandPanel.removeEventListener('mouseenter', desktopHoverHandlers.panelEnter);
        desktopHoverHandlers.panelEnter = null;
    }
    if (desktopHoverHandlers.panelLeave) {
        expandPanel.removeEventListener('mouseleave', desktopHoverHandlers.panelLeave);
        desktopHoverHandlers.panelLeave = null;
    }
    if (_hoverAnimTimer) { clearTimeout(_hoverAnimTimer); _hoverAnimTimer = null; }
    _panelOpenBeforeLeave = false;
    if (lockBtnHandler) {
        lockBtn.removeEventListener('click', lockBtnHandler);
        lockBtnHandler = null;
    }
    if (isMobile()) {
        music.classList.remove('expanded');
        musicToggleBtn.style.display = 'flex';
        document.querySelector('.music-info').style.display = 'flex';
        playBtn.style.display = 'flex';
        setToggleBtnIcon(false);
        showNoteIcon(false);
        lockBtn.style.display = 'none';
        // 修改：根据 mobileExpanded 控制 expanded 状态
        if (mobileExpanded) {
            music.classList.add('expanded');
            setToggleBtnIcon(true);
        } else {
            music.classList.remove('expanded');
            setToggleBtnIcon(false);
        }
    } else {
        music.classList.remove('expanded');
        musicToggleBtn.style.display = 'none';
        document.querySelector('.music-info').style.display = '';
        playBtn.style.display = '';
        mobileExpanded = false; // 离开移动端时重置
        // 重新绑定大屏hover和锁定事件
        desktopHoverHandlers.mouseenter = function() {
            if (_hoverAnimTimer) { clearTimeout(_hoverAnimTimer); _hoverAnimTimer = null; }
            if (!isLocked) {
                music.style.width = '296px';
                music.style.background = 'rgba(255,255,255,0.8)';
                music.classList.add('hover-active');
            }
            showNoteIcon(!musicBox.matches(':hover'));
            if (isPanelEffectivelyOpen() && !expandPanel.classList.contains('open')) {
            restoreCollapsedOverlayState();
            expandPanel.classList.add('open');
            music.classList.add('panel-open');
            expandBtn.classList.add('active');
            expandBtn.title = '收起歌词';
            updatePanelLayout();
            updateLyric(audio.currentTime || 0, true);
            }
            updateSongTitleScroll();
        };
        desktopHoverHandlers.mouseleave = function() {
            if (_hoverAnimTimer) { clearTimeout(_hoverAnimTimer); _hoverAnimTimer = null; }
            setTimeout(_checkPlayerAreaLeave, 30);
        };
        desktopHoverHandlers.boxMouseenter = () => { playBtn.style.display = 'flex'; showNoteIcon(false); updateSongTitleScroll(); };
        desktopHoverHandlers.boxMouseleave = () => {
            playBtn.style.display = 'none';
            setTimeout(() => { if (!music.matches(':hover')) showNoteIcon(true); }, 10);
        };
        desktopHoverHandlers.panelEnter = function() {
            if (_hoverAnimTimer) { clearTimeout(_hoverAnimTimer); _hoverAnimTimer = null; }
            if (!isLocked) {
                music.style.width = '296px';
                music.style.background = 'rgba(255,255,255,0.8)';
                music.classList.add('hover-active');
            }
            showNoteIcon(!musicBox.matches(':hover'));
            updateSongTitleScroll();
        };
        desktopHoverHandlers.panelLeave = function() {
            if (_hoverAnimTimer) { clearTimeout(_hoverAnimTimer); _hoverAnimTimer = null; }
            setTimeout(_checkPlayerAreaLeave, 30);
        };
        music.addEventListener('mouseenter', desktopHoverHandlers.mouseenter);
        music.addEventListener('mouseleave', desktopHoverHandlers.mouseleave);
        musicBox.addEventListener('mouseenter', desktopHoverHandlers.boxMouseenter);
        musicBox.addEventListener('mouseleave', desktopHoverHandlers.boxMouseleave);
        expandPanel.addEventListener('mouseenter', desktopHoverHandlers.panelEnter);
        expandPanel.addEventListener('mouseleave', desktopHoverHandlers.panelLeave);
        showNoteIcon(true);
        playBtn.style.display = 'none';
        lockBtn.style.display = '';
        // 锁定按钮事件
        lockBtnHandler = function(e) {
            e.stopPropagation();
            isLocked = !isLocked;
            if (isLocked) {
                music.classList.add('locked');
                // 锁定图标 SVG
                lockBtn.innerHTML = `<svg width="22" height="22" viewBox="-2.5 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 7.063V5C1.5 2.51472 3.51472 0.5 6 0.5C8.4853 0.5 10.5 2.51472 10.5 5V7.063C11.3626 7.285 12 8.0681 12 9V15C12 16.1046 11.1046 17 10 17H2C0.89543 17 0 16.1046 0 15V9C0 8.0681 0.63739 7.285 1.5 7.063zM7.5 7V5C7.5 4.17157 6.8284 3.5 6 3.5C5.1716 3.5 4.5 4.17157 4.5 5V7H7.5zM6 10C5.4477 10 5 10.4477 5 11V13C5 13.5523 5.4477 14 6 14C6.5523 14 7 13.5523 7 13V11C7 10.4477 6.5523 10 6 10z" fill="#758CA3"/></svg>`;
                lockBtn.title = '解锁播放器';
                showNoteIcon(false);
            } else {
                music.classList.remove('locked');
                // 解锁图标 SVG
                lockBtn.innerHTML = `<svg width="22" height="22" viewBox="-2.5 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 7.063V5C1.5 2.51472 3.51472 0.5 6 0.5C8.4853 0.5 10.5 2.51472 10.5 5H7.5C7.5 4.17157 6.8284 3.5 6 3.5C5.1716 3.5 4.5 4.17157 4.5 5V7H10C11.1046 7 12 7.8954 12 9V15C12 16.1046 11.1046 17 10 17H2C0.89543 17 0 16.1046 0 15V9C0 8.0681 0.63739 7.285 1.5 7.063zM6 10C5.4477 10 5 10.4477 5 11V13C5 13.5523 5.4477 14 6 14C6.5523 14 7 13.5523 7 13V11C7 10.4477 6.5523 10 6 10z" fill="#758CA3"/></svg>`;
                lockBtn.title = '锁定播放器';
                if (!music.matches(':hover')) {
                    music.style.width = '50px';
                    music.style.background = 'rgba(255,255,255,0.35)';
                }
                showNoteIcon(true);
            }
        };
        lockBtn.addEventListener('click', lockBtnHandler);
    }
    updateMobilePanelVisibility();
}

function scrollLyricViewTo(targetIdx) {
    if (!lyricArr.length) return;
    targetIdx = Math.max(0, Math.min(lyricArr.length - 1, targetIdx));

    if (lyricViewTimer) {
        clearInterval(lyricViewTimer);
        lyricViewTimer = null;
    }
    if (targetIdx === lyricViewIndex) {
        updateExpandedLyrics(lyricViewIndex, { direction: 'none', fast: true });
        return;
    }
    const startIdx = lyricViewIndex;
    const distance = Math.abs(targetIdx - startIdx);
    const duration = Math.min(900, Math.max(260, 150 + distance * 24));

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    let lastIdx = startIdx;
    const startedAt = performance.now();

    lyricViewTimer = setInterval(() => {
        const progress = Math.min(1, (performance.now() - startedAt) / duration);
        const eased = easeOutCubic(progress);
        let nextIdx = startIdx + Math.round((targetIdx - startIdx) * eased);
        nextIdx = Math.max(0, Math.min(lyricArr.length - 1, nextIdx));

        if (nextIdx !== lastIdx) {
            const direction = nextIdx > lastIdx ? 'up' : 'down';
            lyricViewIndex = nextIdx;
            lastIdx = nextIdx;
            updateExpandedLyrics(lyricViewIndex, { direction, fast: true });
        }
        if (progress >= 1 || lyricViewIndex === targetIdx) {
            lyricViewIndex = targetIdx;
            updateExpandedLyrics(lyricViewIndex, {
                direction: targetIdx >= startIdx ? 'up' : 'down',
                fast: true
            });
            clearInterval(lyricViewTimer);
            lyricViewTimer = null;
        }
    }, 16);
}

epLyrics.addEventListener('mouseenter', () => {
    epLyrics.classList.add('ep-hovering');
    updateExpandedLyrics(lyricViewIndex, { direction: 'none', fast: false });
});

epLyrics.addEventListener('mouseleave', () => {
    const ctxMenu = document.getElementById('music-context-menu');
    if (ctxMenu && ctxMenu.classList.contains('show') && ctxMenu.matches(':hover')) return;
    clearLyricBrowseIdleTimer();
    stopLyricInertia();
    lyricHovering = false;
    lyricWheelDelta = 0;
    lyricWheelVelocity = 0;
    lyricWheelLastTs = 0;
    if (lyricWheelStopTimer) {
        clearTimeout(lyricWheelStopTimer);
        lyricWheelStopTimer = null;
    }
    lyricTouchY = null;
    lyricTouchLineDelta = 0;
    lyricTouchVelocity = 0;
    lyricTouchLastTs = 0;
    epLyrics.classList.remove('ep-hovering');
    scrollLyricViewTo(lyricIndex, { fast: true });
});

epLyrics.addEventListener('wheel', (e) => {
    if (petPerchedActive || !lyricArr.length) return;
    e.preventDefault();
    stopLyricInertia();
    lyricHovering = true;
    epLyrics.classList.remove('ep-hovering');

    const now = performance.now();
    const dt = Math.max(1, now - lyricWheelLastTs);
    lyricWheelDelta += e.deltaY;
    lyricWheelVelocity = e.deltaY / dt * 16;
    lyricWheelLastTs = now;

    if (Math.abs(lyricWheelDelta) >= 40) {
        const step = lyricWheelDelta > 0 ? 1 : -1;
        lyricWheelDelta = 0;
        const target = Math.max(0, Math.min(lyricArr.length - 1, lyricViewIndex + step));
        if (target !== lyricViewIndex) {
            const direction = target > lyricViewIndex ? 'up' : 'down';
            lyricViewIndex = target;
            updateExpandedLyrics(lyricViewIndex, { direction, fast: true });
            armLyricBrowseIdleReset();
        }
    }

    if (lyricWheelStopTimer) {
        clearTimeout(lyricWheelStopTimer);
    }
    lyricWheelStopTimer = setTimeout(() => {
        lyricWheelStopTimer = null;
        lyricWheelDelta = 0;
        if (!lyricHovering || !lyricArr.length) return;
        epLyrics.classList.add('ep-hovering');
        scrollLyricViewTo(lyricViewIndex, { fast: true });
        armLyricBrowseIdleReset();
        lyricWheelVelocity = 0;
        lyricWheelLastTs = 0;
    }, 150);
}, { passive: false });

epLyrics.addEventListener('touchstart', (e) => {
    if (petPerchedActive || !lyricArr.length || !e.touches || !e.touches.length) return;
    stopLyricInertia();
    lyricTouchY = e.touches[0].clientY;
    lyricTouchLineDelta = 0;
    lyricTouchVelocity = 0;
    lyricTouchLastTs = 0;
    // 触摸中隐藏选择框背景，仅在松手后显示
    epLyrics.classList.remove('ep-hovering');
}, { passive: false });

epLyrics.addEventListener('touchmove', (e) => {
    if (petPerchedActive || !lyricArr.length || lyricTouchY == null || !e.touches || !e.touches.length) return;
    e.preventDefault();
    const y = e.touches[0].clientY;
    const diff = y - lyricTouchY;
    if (Math.abs(diff) < 2) return;
    lyricHovering = true;
    lyricTouchY = y;

    const now = performance.now();
    const dt = Math.max(1, now - lyricTouchLastTs);
    lyricTouchVelocity = diff / dt * 16;
    lyricTouchLastTs = now;

    if (applyLyricScrollDelta(diff)) {
        armLyricBrowseIdleReset();
    }
}, { passive: false });

epLyrics.addEventListener('touchend', () => {
    lyricTouchLineDelta = 0;
    lyricTouchY = null;
    if (!lyricArr.length) return;
    const v = lyricTouchVelocity;
    lyricTouchVelocity = 0;
    lyricTouchLastTs = 0;
    // 松手后显示选择框并吸附到当前中间行
    if (lyricHovering) {
        if (Math.abs(v) > 1.2) {
            startLyricInertia(v);
        } else {
            epLyrics.classList.add('ep-hovering');
            scrollLyricViewTo(lyricViewIndex, { fast: true });
            armLyricBrowseIdleReset();
        }
    }
});

epLyrics.addEventListener('click', (e) => {
    if (petPerchedActive || !lyricArr.length) return;
    const target = e.target.closest('[data-lyric-idx]');
    if (!target) return;
    const idx = Number(target.dataset.lyricIdx);
    if (!Number.isFinite(idx) || idx < 0 || idx >= lyricArr.length) return;

    if (idx === lyricViewIndex) {
        const line = lyricArr[idx];
        if (line && Number.isFinite(line.time)) {
            clearLyricBrowseIdleTimer();
            lyricHovering = false;
            audio.currentTime = line.time;
            lyricIndex = idx;
            lyricViewIndex = idx;

            renderMiniLyric(idx);
            updateExpandedLyrics(lyricViewIndex, { direction: 'none', fast: true });
            if (audio.duration && isFinite(audio.duration)) {
                epProgressFill.style.width = ((audio.currentTime / audio.duration) * 100) + '%';
                epTimeCur.textContent = formatTime(audio.currentTime);
            }
        }
        return;
    }

    lyricHovering = true;
    scrollLyricViewTo(idx, { fast: true });
    armLyricBrowseIdleReset();
});

function setToggleBtnIcon(expanded) {
    const icon = musicToggleBtn.querySelector('.toggle-icon');
    if (!icon) return;
    if (expanded) {
        icon.setAttribute('viewBox', '0 0 24 24');
        icon.innerHTML = '<path d="M16 19l-8-7 8-7v14z" fill="var(--mini-accent)"/>';
        musicToggleBtn.title = '收回播放器';
        music.style.width = '260px';
        lockBtn.style.display = 'none';
        console.log('MyBlog.top：音乐播放器展开');
    } else {
        icon.setAttribute('viewBox', '0 0 24 24');
        icon.innerHTML = '<path d="M14.3187 2.50498C13.0514 2.35716 11.8489 3.10033 11.4144 4.29989C11.3165 4.57023 11.2821 4.86251 11.266 5.16888C11.2539 5.40001 11.2509 5.67552 11.2503 6L11.25 6.45499C11.25 6.4598 11.25 6.4646 11.25 6.46938V14.5359C10.4003 13.7384 9.25721 13.25 8 13.25C5.37665 13.25 3.25 15.3766 3.25 18C3.25 20.6234 5.37665 22.75 8 22.75C10.6234 22.75 12.75 20.6234 12.75 18V9.21059C12.8548 9.26646 12.9683 9.32316 13.0927 9.38527L15.8002 10.739C16.2185 10.9481 16.5589 11.1183 16.8378 11.2399C17.119 11.3625 17.3958 11.4625 17.6814 11.4958C18.9486 11.6436 20.1511 10.9004 20.5856 9.70089C20.6836 9.43055 20.7179 9.13826 20.7341 8.83189C20.75 8.52806 20.75 8.14752 20.75 7.67988L20.7501 7.59705C20.7502 7.2493 20.7503 6.97726 20.701 6.71946C20.574 6.05585 20.2071 5.46223 19.6704 5.05185C19.4618 4.89242 19.2185 4.77088 18.9074 4.6155L16.1999 3.26179C15.7816 3.05264 15.4412 2.88244 15.1623 2.76086C14.8811 2.63826 14.6043 2.53829 14.3187 2.50498Z" fill="var(--mini-accent)"/>';
        musicToggleBtn.title = '展开播放器';
        music.style.width = '';
        lockBtn.style.display = '';
    }
}

musicToggleBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    if (_mobileToggleAnimating) return;
    if (!music.classList.contains('expanded')) {
        // 展开
        music.classList.add('expanded');
        setToggleBtnIcon(true);

        if (isMobile()) {
            mobileExpanded = true;
            updateMobilePanelVisibility();
            if (panelOpen) {
                _mobileToggleAnimating = true;
                setTimeout(function() {
                    expandPanel.classList.add('open');
                    music.classList.add('panel-open');
                    expandBtn.classList.add('active');
                    expandBtn.title = '收起歌词';
                    restoreCollapsedOverlayState();
                    updatePanelLayout();
                    updateLyric(audio.currentTime || 0, true);
                    if (audio.duration && isFinite(audio.duration)) {
                        epTimeCur.textContent = formatTime(audio.currentTime);
                        epTimeDur.textContent = formatTime(audio.duration);
                        epProgressFill.style.width = ((audio.currentTime / audio.duration) * 100) + '%';
                    }
                    _mobileToggleAnimating = false;
                }, 600);
            }
        } else {
            updateMobilePanelVisibility();
            if (panelOpen) {
                restoreCollapsedOverlayState();
                updatePanelLayout();
            }
        }
    } else {
        // 折叠
        if (isMobile() && panelOpen && expandPanel.classList.contains('open')) {
            _mobileToggleAnimating = true;
            rememberCollapsedOverlayState();

            expandPanel.classList.remove('open');
            music.classList.remove('panel-open');
            expandBtn.classList.remove('active');
            expandBtn.title = '展开歌词';
            if (epPlaylist) epPlaylist.classList.remove('show');
            if (epEq) epEq.classList.remove('show');
            setTimeout(function() {
                music.classList.remove('expanded');
                setToggleBtnIcon(false);
                mobileExpanded = false;
                updateMobilePanelVisibility();
                _mobileToggleAnimating = false;
            }, 200);
        } else {
            if (panelOpen) rememberCollapsedOverlayState();
            music.classList.remove('expanded');
            setToggleBtnIcon(false);
            if (isMobile()) mobileExpanded = false;
            updateMobilePanelVisibility();
        }
    }
});

setMobileMusicUI();
_wasMobile = isMobile();
window.addEventListener('resize', function() {
    if (_resizeAnimTimer) return;
    const nowMobile = isMobile();
    const crossed = _wasMobile !== nowMobile;

    // PC → 移动端：锁定且面板展开时，先上下折叠面板再左滑收起
    if (crossed && !_wasMobile && nowMobile && isLocked && panelOpen && expandPanel.classList.contains('open')) {
        expandPanel.classList.remove('open');
        music.classList.remove('panel-open');
        expandBtn.classList.remove('active');
        _resizeAnimTimer = setTimeout(function() {
            _resizeAnimTimer = null;
            _wasMobile = isMobile();
            if (isMobile()) {
                setMobileMusicUI();
            } else {
                expandPanel.classList.add('open');
                music.classList.add('panel-open');
                expandBtn.classList.add('active');
                expandBtn.title = '收起歌词';
                updatePanelLayout();
            }
        }, 300);
        return;
    }
    // 移动端 → PC：锁定且面板状态为展开时，先右滑展开播放器再上下展开面板
    if (crossed && _wasMobile && !nowMobile && isLocked && panelOpen) {
        expandPanel.classList.remove('open');
        music.classList.remove('panel-open');
        expandBtn.classList.remove('active');
        setMobileMusicUI();
        _wasMobile = nowMobile;
        _resizeAnimTimer = setTimeout(function() {
            _resizeAnimTimer = null;
            if (!isMobile() && isLocked && panelOpen) {
                expandPanel.classList.add('open');
                music.classList.add('panel-open');
                expandBtn.classList.add('active');
                expandBtn.title = '收起歌词';
                updatePanelLayout();
                updateLyric(audio.currentTime || 0, true);
            }
        }, 200);
        return;
    }
    // 常规 resize 处理
    setMobileMusicUI();
    if (nowMobile && mobileExpanded) {
        music.classList.add('expanded');
        setToggleBtnIcon(true);
    } else if (nowMobile) {
        music.classList.remove('expanded');
        setToggleBtnIcon(false);
    }
    _wasMobile = nowMobile;
});

function showNoteIcon(show) {
    if (isLocked && music.matches(':hover')) {
        musicBox.classList.remove('show-note');
        return;
    }
    if (show) musicBox.classList.add('show-note');
    else musicBox.classList.remove('show-note');
}

function copyTextToClipboard(text) {
    if (typeof text !== 'string') text = String(text || '');
    if (!text) return Promise.resolve(false);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
    }
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return Promise.resolve(!!ok);
    } catch {
        return Promise.resolve(false);
    }
}

function getCurrentLyricCopyText() {
    if (!lyricArr.length) return '';
    let idx = lyricIndex;
    if (Number.isFinite(lyricViewIndex) && lyricViewIndex >= 0 && lyricViewIndex < lyricArr.length && lyricViewIndex !== lyricIndex) {
        idx = lyricViewIndex;
    }
    if (!lyricArr[idx]) return '';
    const line = lyricArr[idx];
    const main = (line.text || '').trim();
    const trans = (line.trans || '').trim();
    if (main && trans) return main + '\n' + trans;
    return main;
}

function createMusicContextMenu() {
    const existing = document.getElementById('music-context-menu');
    if (existing) return existing;
    const menu = document.createElement('div');
    menu.id = 'music-context-menu';
    menu.className = 'music-context-menu';
    menu.innerHTML = `
        <div class="mcm-item" data-action="copyTitle"><span>复制歌名</span><span class="mcm-right" id="mcm-sc-copy-title"></span></div>
        <div class="mcm-item" data-action="copyLyric"><span>复制歌词</span><span class="mcm-right" id="mcm-sc-copy-lyric"></span></div>
        <div class="mcm-sep"></div>
        <div class="mcm-item" data-action="prev"><span>上一曲</span><span class="mcm-right" id="mcm-sc-prev"></span></div>
        <div class="mcm-item" data-action="next"><span>下一曲</span><span class="mcm-right" id="mcm-sc-next"></span></div>
        <div class="mcm-sep"></div>
        <div class="mcm-item" data-action="eq"><span>EQ调节</span><span class="mcm-mode-icon" aria-hidden="true"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"><g id="ic_fluent_device_eq_24_filled" fill="currentColor" fill-rule="nonzero"><path d="M12,3 C12.5128358,3 12.9355072,3.38604019 12.9932723,3.88337887 L13,4 L13,20 C13,20.5522847 12.5522847,21 12,21 C11.4871642,21 11.0644928,20.6139598 11.0067277,20.1166211 L11,20 L11,4 C11,3.44771525 11.4477153,3 12,3 Z M8,6 C8.51283584,6 8.93550716,6.38604019 8.99327227,6.88337887 L9,7 L9,17 C9,17.5522847 8.55228475,18 8,18 C7.48716416,18 7.06449284,17.6139598 7.00672773,17.1166211 L7,17 L7,7 C7,6.44771525 7.44771525,6 8,6 Z M16,6 C16.5128358,6 16.9355072,6.38604019 16.9932723,6.88337887 L17,7 L17,17 C17,17.5522847 16.5522847,18 16,18 C15.4871642,18 15.0644928,17.6139598 15.0067277,17.1166211 L15,17 L15,7 C15,6.44771525 15.4477153,6 16,6 Z M4,9 C4.51283584,9 4.93550716,9.38604019 4.99327227,9.88337887 L5,10 L5,14 C5,14.5522847 4.55228475,15 4,15 C3.48716416,15 3.06449284,14.6139598 3.00672773,14.1166211 L3,14 L3,10 C3,9.44771525 3.44771525,9 4,9 Z M20,9 C20.5128358,9 20.9355072,9.38604019 20.9932723,9.88337887 L21,10 L21,14 C21,14.5522847 20.5522847,15 20,15 C19.4871642,15 19.0644928,14.6139598 19.0067277,14.1166211 L19,14 L19,10 C19,9.44771525 19.4477153,9 20,9 Z"></path></g></g></svg></span></div>
        <div class="mcm-item mcm-submenu-host" data-action="mode">
            <span>播放模式</span>
            <span class="mcm-right" id="mcm-mode-label"></span>
            <div class="mcm-submenu" id="mcm-mode-submenu">
                <div class="mcm-item" data-action="mode:list"><span>列表循环</span><span class="mcm-mode-icon" aria-hidden="true"><svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path d="m 8 1 v 2 h -4 c -2.199219 0 -4 1.800781 -4 4 v 2 c 0 1.019531 0.386719 1.964844 1.019531 2.671875 c 0.367188 0.410156 1 0.445313 1.410157 0.078125 c 0.414062 -0.367188 0.449218 -1 0.078124 -1.414062 c -0.316406 -0.351563 -0.507812 -0.8125 -0.507812 -1.335938 v -2 c 0 -1.125 0.875 -2 2 -2 h 4 v 2 h 1 v -0.007812 c 0.265625 0.003906 0.519531 -0.101563 0.707031 -0.285157 l 2 -2 c 0.390625 -0.390625 0.390625 -1.023437 0 -1.414062 l -2 -2 c -0.1875 -0.183594 -0.441406 -0.289063 -0.707031 -0.285157 v -0.007812 z m 6.289062 3 c -0.265624 -0.011719 -0.523437 0.078125 -0.71875 0.257812 c -0.414062 0.367188 -0.449218 1 -0.078124 1.410157 c 0.316406 0.355469 0.507812 0.816406 0.507812 1.339843 v 2 c 0 1.125 -0.875 2 -2 2 h -4 v -2.007812 h -1 v 0.007812 c -0.265625 -0.003906 -0.519531 0.101563 -0.707031 0.285157 l -2 2 c -0.390625 0.390625 -0.390625 1.023437 0 1.414062 l 2 2 c 0.1875 0.183594 0.441406 0.289063 0.707031 0.285157 v 0.007812 h 1 v -1.992188 h 4 c 2.199219 0 4 -1.804687 4 -4 v -2 c 0 -1.023437 -0.386719 -1.96875 -1.019531 -2.675781 c -0.175781 -0.199219 -0.425781 -0.316406 -0.691407 -0.332031 z m 0 0" fill="currentColor"/></svg></span></div>
                <div class="mcm-item" data-action="mode:single"><span>单曲循环</span><span class="mcm-mode-icon" aria-hidden="true"><svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path d="m 7 1 v 2 h -3 c -2.199219 0 -4 1.800781 -4 4 v 2 c 0 1.019531 0.386719 1.964844 1.019531 2.671875 c 0.367188 0.410156 1 0.445313 1.410157 0.078125 c 0.414062 -0.367188 0.449218 -1 0.078124 -1.414062 c -0.316406 -0.351563 -0.507812 -0.8125 -0.507812 -1.335938 v -2 c 0 -1.125 0.875 -2 2 -2 h 3 v 2 h 1 v -0.007812 c 0.265625 0.003906 0.519531 -0.101563 0.707031 -0.285157 l 2 -2 c 0.207031 -0.207031 0.3125 -0.496093 0.289063 -0.789062 c 0 -0.015625 -0.003906 -0.03125 -0.007813 -0.046875 c -0.007812 -0.070313 -0.023437 -0.136719 -0.046875 -0.203125 c -0.011718 -0.035157 -0.023437 -0.070313 -0.042968 -0.101563 c 0 -0.007812 -0.003907 -0.011718 -0.007813 -0.019531 c -0.011719 -0.023437 -0.027344 -0.046875 -0.039063 -0.070313 c -0.007812 -0.011718 -0.019531 -0.027343 -0.027343 -0.039062 c -0.015625 -0.019531 -0.027344 -0.042969 -0.042969 -0.0625 c -0.007812 -0.007812 -0.015625 -0.015625 -0.023438 -0.023438 c -0.015624 -0.019531 -0.03125 -0.039062 -0.050781 -0.058593 l -2 -2 c -0.1875 -0.183594 -0.441406 -0.289063 -0.707031 -0.285157 v -0.007812 z m 7 1 c -1.105469 0 -2 0.894531 -2 2 s 0.894531 2 2 2 s 2 -0.894531 2 -2 s -0.894531 -2 -2 -2 z m 1 5 c -0.550781 0 -1 0.449219 -1 1 v 1.007812 c 0 1.125 -0.875 2 -2 2 h -4 v -2.007812 h -1 v 0.007812 c -0.265625 -0.003906 -0.519531 0.101563 -0.707031 0.285157 l -2 2 c -0.390625 0.390625 -0.390625 1.023437 0 1.414062 l 2 2 c 0.1875 0.183594 0.441406 0.289063 0.707031 0.285157 v 0.007812 h 1 v -1.992188 h 4 c 2.199219 0 4 -1.804687 4 -4 v -1.007812 c 0 -0.550781 -0.449219 -1 -1 -1 z m 0 0" fill="currentColor"/></svg></span></div>
                <div class="mcm-item" data-action="mode:shuffle"><span>随机播放</span><span class="mcm-mode-icon" aria-hidden="true"><svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path d="m 12 1 v 2 h -3 c -0.859375 0 -1.59375 0.480469 -2.011719 1.007812 c -0.417969 0.523438 -0.648437 1.074219 -0.882812 1.542969 l -0.105469 0.210938 l -0.105469 -0.210938 c -0.191406 -0.382812 -0.386719 -0.816406 -0.671875 -1.25 c -0.414062 -0.632812 -1.207031 -1.300781 -2.222656 -1.300781 h -3 v 2 h 3 c 0.296875 0 0.316406 0.039062 0.550781 0.398438 c 0.164063 0.246093 0.34375 0.625 0.554688 1.050781 l 0.777343 1.550781 l -0.777343 1.550781 c -0.261719 0.523438 -0.476563 0.96875 -0.65625 1.199219 c -0.183594 0.226562 -0.199219 0.25 -0.449219 0.25 h -3 v 2 h 3 c 0.859375 0 1.59375 -0.480469 2.011719 -1.007812 c 0.417969 -0.523438 0.648437 -1.074219 0.882812 -1.542969 l 0.105469 -0.210938 l 0.105469 0.210938 c 0.164062 0.328125 0.335937 0.703125 0.5625 1.078125 c 0.414062 0.6875 1.222656 1.472656 2.332031 1.472656 h 3 v 2 h 1 v -0.007812 c 0.265625 0.003906 0.519531 -0.101563 0.707031 -0.285157 l 2 -2 c 0.390625 -0.390625 0.390625 -1.023437 0 -1.414062 l -2 -2 c -0.1875 -0.183594 -0.441406 -0.289063 -0.707031 -0.285157 v -0.007812 h -1 v 2 h -3 c -0.324219 0 -0.351562 -0.058594 -0.617188 -0.503906 c -0.148437 -0.242188 -0.304687 -0.574219 -0.488281 -0.945313 l -0.777343 -1.550781 l 0.777343 -1.550781 c 0.261719 -0.523438 0.476563 -0.96875 0.65625 -1.199219 c 0.183594 -0.226562 0.199219 -0.25 0.449219 -0.25 h 3 v 2 h 1 v -0.007812 c 0.265625 0.003906 0.519531 -0.101563 0.707031 -0.285157 l 2 -2 c 0.390625 -0.390625 0.390625 -1.023437 0 -1.414062 l -2 -2 c -0.1875 -0.183594 -0.441406 -0.289063 -0.707031 -0.285157 v -0.007812 z m 0 0" fill="currentColor"/></svg></span></div>
            </div>
        </div>
        <div class="mcm-item" data-action="toggleTranslation">
            <span>歌词翻译</span>
            <span class="mcm-check" id="mcm-trans-check"></span>
        </div>
    `;
    document.body.appendChild(menu);
    return menu;
}

function positionContextMenu(menu, x, y) {
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    menu.style.left = '0px';
    menu.style.top = '0px';
    menu.classList.add('show');
    const rect = menu.getBoundingClientRect();
    let left = x;
    let top = y;
    if (left + rect.width + 8 > vw) left = Math.max(8, vw - rect.width - 8);
    if (top + rect.height + 8 > vh) top = Math.max(8, vh - rect.height - 8);
    if (left < 8) left = 8;
    if (top < 8) top = 8;
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
}

function updateContextMenuSubmenuPlacement(menu) {
    const host = menu.querySelector('.mcm-submenu-host');
    const submenu = menu.querySelector('#mcm-mode-submenu');
    if (!host || !submenu) return;

    menu.classList.remove('submenu-left');
    submenu.style.maxHeight = '';
    submenu.style.overflowY = '';

    if (isMobile()) {
        menu.classList.add('submenu-left');
        return;
    }

    const hostRect = host.getBoundingClientRect();
    submenu.style.left = '100%';
    submenu.style.right = '';
    submenu.style.bottom = '0';

    const subRect = submenu.getBoundingClientRect();
    const vw = Math.max(1, window.innerWidth);
    const need = subRect.width + 16;
    const overflowRight = (hostRect.right + need) > vw;
    const overflowLeft = (hostRect.left - need) < 0;

    if (overflowRight && !overflowLeft) {
        menu.classList.add('submenu-left');
    } else if (overflowRight && overflowLeft) {
        submenu.style.maxWidth = Math.max(120, vw - 32) + 'px';
        submenu.style.overflowX = 'hidden';
    }
}

function closeContextMenu() {
    const menu = document.getElementById('music-context-menu');
    if (!menu) return;
    menu.classList.remove('show');
    const submenu = menu.querySelector('#mcm-mode-submenu');
    if (submenu) submenu.classList.remove('show');
}

function syncContextMenuState(menu) {
    const modeLabelEl = menu.querySelector('#mcm-mode-label');
    if (modeLabelEl) modeLabelEl.textContent = getPlayModeLabel(playMode);
    const check = menu.querySelector('#mcm-trans-check');
    if (check) check.className = 'mcm-check' + (translationEnabled ? ' on' : '');

    const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
    const modLabel = isMac ? 'Cmd+Option' : 'Ctrl+Alt';
    const scCopyTitle = menu.querySelector('#mcm-sc-copy-title');
    const scCopyLyric = menu.querySelector('#mcm-sc-copy-lyric');
    const scPrev = menu.querySelector('#mcm-sc-prev');
    const scNext = menu.querySelector('#mcm-sc-next');
    if (scCopyTitle) scCopyTitle.textContent = modLabel + '+C';
    if (scCopyLyric) scCopyLyric.textContent = modLabel + '+L';
    if (scPrev) scPrev.textContent = modLabel + '+←';
    if (scNext) scNext.textContent = modLabel + '+→';

    const copyItem = menu.querySelector('[data-action="copyLyric"]');
    const copyText = getCurrentLyricCopyText();
    if (copyItem) copyItem.classList.toggle('mcm-disabled', !copyText);
}

function openContextMenu(x, y, source) {
    const menu = createMusicContextMenu();
    syncContextMenuState(menu);
    positionContextMenu(menu, x, y);
    updateContextMenuSubmenuPlacement(menu);
    if (source === 'touch') {
        const submenu = menu.querySelector('#mcm-mode-submenu');
        if (submenu) submenu.classList.remove('show');
    }
}

function isEventInsidePlayer(target) {
    if (!target) return false;
    return !!(target.closest && (target.closest('#dynamic-music-player') || target.closest('#expand-panel') || target.closest('.music-toggle-btn') || target.closest('#music-context-menu')));
}

let _playerLongPressTimer = null;
let _playerLongPressStart = null;
function setupPlayerContextMenuEvents() {
    const menu = createMusicContextMenu();

    const isEditableTarget = (t) => {
        if (!t) return false;
        const tag = (t.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
        if (t.isContentEditable) return true;
        return false;
    };

    const runMenuAction = (action) => {
        if (!action) return;
        if (action === 'copyTitle') {
            let idx = current;
            if (epPlaylist && epPlaylist.classList.contains('show') && Number.isFinite(hoveredPlaylistIndex) && hoveredPlaylistIndex >= 0 && hoveredPlaylistIndex < songs.length) {
                idx = hoveredPlaylistIndex;
            }
            const song = songs[idx];
            const title = song ? (song.title || getFileStem(song.src)) : '';
            copyTextToClipboard(title).finally(() => closeContextMenu());
            return;
        }
        if (action === 'copyLyric') {
            const text = getCurrentLyricCopyText();
            copyTextToClipboard(text).finally(() => closeContextMenu());
            return;
        }
        if (action === 'prev') {
            closeContextMenu();
            if (!songs.length) return;
            playSongByIndex((current - 1 + songs.length) % songs.length);
            return;
        }
        if (action === 'next') {
            closeContextMenu();
            if (!songs.length) return;
            playSongByIndex((current + 1) % songs.length);
            return;
        }
        if (action === 'eq') {
            closeContextMenu();
            if (_expandClickGuard) return;
            if (!panelOpen) {
                _expandClickGuard = true;
                setTimeout(function() { _expandClickGuard = false; }, 1000);
            }
            openEQPanel();
            return;
        }
        if (action === 'toggleTranslation') {
            translationEnabled = !translationEnabled;
            closeContextMenu();
            updateLyric(audio.currentTime || 0, true);
            updatePanelLayout();
            emitLyricState();
            return;
        }
        if (action === 'mode') {
            const submenu = menu.querySelector('#mcm-mode-submenu');
            if (submenu) {
                updateContextMenuSubmenuPlacement(menu);
                submenu.classList.toggle('show');
            }
            return;
        }
        if (action.startsWith('mode:')) {
            playMode = action.split(':')[1] || 'list';
            syncContextMenuState(menu);
            closeContextMenu();
            return;
        }
    };

    menu.addEventListener('click', (e) => {
        const item = e.target.closest('.mcm-item');
        if (!item) return;
        const action = item.dataset.action;
        if (!action) return;
        if (item.classList.contains('mcm-disabled')) return;

        runMenuAction(action);
    });

    document.addEventListener('mousedown', (e) => {
        const m = document.getElementById('music-context-menu');
        if (!m || !m.classList.contains('show')) return;
        if (e.target && e.target.closest && e.target.closest('#music-context-menu')) return;
        closeContextMenu();
    }, true);

    document.addEventListener('scroll', () => {
        closeContextMenu();
    }, true);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeContextMenu();
        if (isEditableTarget(e.target)) return;

        const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
        const modOk = isMac ? (e.metaKey && e.altKey) : (e.ctrlKey && e.altKey);
        if (!modOk) return;

        const code = e.code || '';
        if (code === 'KeyC') {
            e.preventDefault();
            runMenuAction('copyTitle');
            return;
        }
        if (code === 'KeyL') {
            e.preventDefault();
            runMenuAction('copyLyric');
            return;
        }
        if (code === 'ArrowLeft') {
            e.preventDefault();
            runMenuAction('prev');
            return;
        }
        if (code === 'ArrowRight') {
            e.preventDefault();
            runMenuAction('next');
            return;
        }
    }, true);

    document.addEventListener('contextmenu', (e) => {
        if (!isEventInsidePlayer(e.target)) return;
        e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        openContextMenu(e.clientX, e.clientY, 'mouse');
    }, true);

    const touchStart = (e) => {
        if (!isEventInsidePlayer(e.target)) return;
        if (!e.touches || !e.touches.length) return;
        _playerLongPressStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        if (_playerLongPressTimer) clearTimeout(_playerLongPressTimer);
        _playerLongPressTimer = setTimeout(() => {
            openContextMenu(_playerLongPressStart.x, _playerLongPressStart.y, 'touch');
        }, 550);
    };
    const touchMove = (e) => {
        if (!_playerLongPressStart || !e.touches || !e.touches.length) return;
        const dx = e.touches[0].clientX - _playerLongPressStart.x;
        const dy = e.touches[0].clientY - _playerLongPressStart.y;
        if (Math.hypot(dx, dy) > 10) {
            if (_playerLongPressTimer) clearTimeout(_playerLongPressTimer);
            _playerLongPressTimer = null;
        }
    };
    const touchEnd = () => {
        if (_playerLongPressTimer) clearTimeout(_playerLongPressTimer);
        _playerLongPressTimer = null;
        _playerLongPressStart = null;
    };

    document.addEventListener('touchstart', touchStart, { passive: true, capture: true });
    document.addEventListener('touchmove', touchMove, { passive: true, capture: true });
    document.addEventListener('touchend', touchEnd, { passive: true, capture: true });
    document.addEventListener('touchcancel', touchEnd, { passive: true, capture: true });
}

// 音频加载状态处理
let isAudioLoading = false;
let canRotate = false; // 控制封面旋转
let _consecutiveAudioErrors = 0;

audio.addEventListener('waiting', () => {
    isAudioLoading = true;
    canRotate = false; // 禁止旋转
    setPlayBtn(true, true);
    setImgRotate(false); // 停止旋转
    emitLyricState();
});

audio.addEventListener('canplay', () => {
    _consecutiveAudioErrors = 0;
    isAudioLoading = false;
    canRotate = true; // 允许旋转
    setPlayBtn(audio.paused, false);
    if (playing) setImgRotate(true); // 若正在播放则恢复旋转
    emitLyricState();
});

audio.addEventListener('canplaythrough', () => {
    isAudioLoading = false;
    canRotate = true;
    setPlayBtn(audio.paused, false);
    if (playing) setImgRotate(true);
});

audio.addEventListener('loadeddata', () => {
    isAudioLoading = false;
    canRotate = true;
    setPlayBtn(audio.paused, false);
    if (playing) setImgRotate(true);
});

audio.addEventListener('playing', () => {
    _consecutiveAudioErrors = 0;
    emitLyricState();
});

audio.addEventListener('error', () => {
    if (!audio.getAttribute('src')) return;
    isAudioLoading = false;
    canRotate = false;
    playing = false;
    setImgRotate(false);
    setPlayBtn(true, false);
    const failedTitle = songs[current]?.title || '';
    blogPlayerHost?.dispatchEvent(new CustomEvent('bluedream:music-error', {
        detail: { index: current, title: failedTitle }
    }));
    if (songs.length > 1 && _consecutiveAudioErrors < Math.min(songs.length, 4)) {
        _consecutiveAudioErrors += 1;
        songLyric.textContent = '当前曲目受限，自动切歌...';
        setTimeout(() => {
            if (!playing && songs.length > 1) {
                playSongByIndex(getNextSongIndex(), false);
            }
        }, 450);
    } else {
        songLyric.textContent = '当前曲目暂不可播放';
    }
});

playBtn.addEventListener('click', e => { 
    e.stopPropagation(); 
    if (isAudioLoading) return;
    if (!songs.length) return;
    if (_eqGains.some((g) => g !== 0) || _audioCtx !== null) {
        initAudioEQ();
        if (_audioCtx && _audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
    }
    // 点击播放时才加载音频
    if (!audio.src || audioLoadedIndex !== current) {
        const song = songs[current];
        audio.src = toAbsoluteUrl(song._encodedSrc || encodeURI(song.src));
        audioLoadedIndex = current;
        setPlayBtn(true, true);
        audio.load();
        audio.play().catch(() => {});
        return;
    }
    playing ? audio.pause() : audio.play().catch(() => {}); 
});

audio.addEventListener('play', () => { 
    playing = true; 
    setPlayBtn(false, false); 
    if (canRotate) setImgRotate(true); // 仅允许时旋转
    emitLyricState();
});

audio.addEventListener('pause', () => {
    playing = false; 
    setPlayBtn(true, isAudioLoading); 
    // 优化：只在动画存在时计算角度
    const computedStyle = window.getComputedStyle(musicImg);
    const matrix = computedStyle.transform;
    let angle = 0;
    if (matrix && matrix !== 'none') {
        const values = matrix.split('(')[1].split(')')[0].split(',');
        const a = parseFloat(values[0]), b = parseFloat(values[1]);
        angle = Math.round(Math.atan2(b, a) * (180/Math.PI));
        if (angle < 0) angle += 360;
    }
    musicImg.style.setProperty('--img-rotate-angle', angle + 'deg');
    setImgRotate(false);
    emitLyricState();
});

audio.addEventListener('seeked', () => {
    emitLyricState();
});

audio.addEventListener('timeupdate', () => {
    updateLyric(audio.currentTime);
    // 更新展开面板进度条和时间
    if (isPanelEffectivelyOpen() && audio.duration && isFinite(audio.duration)) {
        const pct = (audio.currentTime / audio.duration) * 100;
        epProgressFill.style.width = pct + '%';
        epTimeCur.textContent = formatTime(audio.currentTime);
        epTimeDur.textContent = formatTime(audio.duration);
    }
});

function getLoopContextSongs() {
    if (!MUSIC_PLAYER_CONFIG.loopCurrentList || !loopContextActive || currentLoopContext === undefined) return null;
    const contextSongs = songs
        .map((s, i) => ({ song: s, idx: i }))
        .filter(item => item.song._playlistId === currentLoopContext);
    return contextSongs.length > 0 ? contextSongs : null;
}

function getNextSongIndex() {
    if (!songs.length) return 0;
    
    const contextSongs = getLoopContextSongs();
    if (contextSongs) {
        const currentPosInContext = contextSongs.findIndex(item => item.idx === current);
        if (currentPosInContext !== -1) {
            if (playMode === 'shuffle') {
                if (contextSongs.length <= 1) return current;
                let nextPos = currentPosInContext;
                for (let i = 0; i < 8 && nextPos === currentPosInContext; i++) {
                    nextPos = Math.floor(Math.random() * contextSongs.length);
                }
                if (nextPos === currentPosInContext) nextPos = (currentPosInContext + 1) % contextSongs.length;
                return contextSongs[nextPos].idx;
            }
            const nextPos = (currentPosInContext + 1) % contextSongs.length;
            return contextSongs[nextPos].idx;
        }
    }
    
    if (playMode === 'shuffle') {
        if (songs.length <= 1) return current;
        let nextIdx = current;
        for (let i = 0; i < 8 && nextIdx === current; i++) {
            nextIdx = Math.floor(Math.random() * songs.length);
        }
        if (nextIdx === current) nextIdx = (current + 1) % songs.length;
        return nextIdx;
    }
    
    return (current + 1) % songs.length;
}

function getPrevSongIndex() {
    if (!songs.length) return 0;
    
    const contextSongs = getLoopContextSongs();
    if (contextSongs) {
        const currentPosInContext = contextSongs.findIndex(item => item.idx === current);
        if (currentPosInContext !== -1) {
            if (playMode === 'shuffle') {
                if (contextSongs.length <= 1) return current;
                let prevPos = currentPosInContext;
                for (let i = 0; i < 8 && prevPos === currentPosInContext; i++) {
                    prevPos = Math.floor(Math.random() * contextSongs.length);
                }
                if (prevPos === currentPosInContext) prevPos = (currentPosInContext - 1 + contextSongs.length) % contextSongs.length;
                return contextSongs[prevPos].idx;
            }
            const prevPos = (currentPosInContext - 1 + contextSongs.length) % contextSongs.length;
            return contextSongs[prevPos].idx;
        }
    }
    
    if (playMode === 'shuffle') {
        if (songs.length <= 1) return current;
        let prevIdx = current;
        for (let i = 0; i < 8 && prevIdx === current; i++) {
            prevIdx = Math.floor(Math.random() * songs.length);
        }
        if (prevIdx === current) prevIdx = (current - 1 + songs.length) % songs.length;
        return prevIdx;
    }
    
    return (current - 1 + songs.length) % songs.length;
}

audio.addEventListener('ended', () => {
    if (!songs.length) return;
    if (playMode === 'single') {
        playSongByIndex(current, false);
        return;
    }
    playSongByIndex(getNextSongIndex(), false);
});

function formatTime(sec) {
    if (!sec || !isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
}

function playSongByIndex(idx, updateLoopContext = true, activateLoopContext = false) {
    setSong(idx);
    const song = songs[current];
    if (updateLoopContext && MUSIC_PLAYER_CONFIG.loopCurrentList) {
        currentLoopContext = song._playlistId;
        if (activateLoopContext) {
            loopContextActive = true;
        }
    }
    audio.src = toAbsoluteUrl(song._encodedSrc || encodeURI(song.src));
    audioLoadedIndex = current;
    setPlayBtn(true, true);
    canRotate = false;
    audio.load();
    audio.play();
    updatePlaylistActive();
}

// 展开/折叠面板
function togglePanel() {
    panelOpen = !panelOpen;
    if (panelOpen) {
        expandPanel.classList.add('open');
        music.classList.add('panel-open');
        expandBtn.classList.add('active');
        expandBtn.title = '收起歌词';
        updatePanelLayout();
        updateMobilePanelVisibility();
        updateLyric(audio.currentTime || 0, true);
        if (audio.duration && isFinite(audio.duration)) {
            epTimeCur.textContent = formatTime(audio.currentTime);
            epTimeDur.textContent = formatTime(audio.duration);
            epProgressFill.style.width = ((audio.currentTime / audio.duration) * 100) + '%';
        }
    } else {
        expandPanel.classList.remove('open');
        music.classList.remove('panel-open');
        expandBtn.classList.remove('active');
        expandBtn.title = '展开歌词';
        epPlaylist.classList.remove('show');
        if (epEq) epEq.classList.remove('show');
        updatePanelLayout();
        updateMobilePanelVisibility();
    }
}

expandBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (!panelOpen) {
        _expandClickGuard = true;
        setTimeout(function() { _expandClickGuard = false; }, 1000);
    }
    togglePanel();
    if (!panelOpen) {
        blogPlayerHost?.dispatchEvent(new CustomEvent('bluedream:music-panel-closed'));
    }
});

// 展开面板上一曲/下一曲
epPrevBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (!songs.length) return;
    playSongByIndex(getPrevSongIndex(), false);
});

epNextBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (!songs.length) return;
    playSongByIndex(getNextSongIndex(), false);
});

// 展开面板进度条拖动
epProgressBar.addEventListener('click', e => {
    if (!audio.duration || !isFinite(audio.duration)) return;
    const rect = epProgressBar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetTime = ratio * audio.duration;
    const targetLyricIndex = findLyricIndexByTime(targetTime);
    fastScrollLyricsTo(targetLyricIndex);
    audio.currentTime = targetTime;
    epProgressFill.style.width = (ratio * 100) + '%';
    epTimeCur.textContent = formatTime(audio.currentTime);
});

// 播放列表
function updatePlaylistActive() {
    const items = epPlaylistList.querySelectorAll('.ep-playlist-item[data-song-index]');
    items.forEach((el) => {
        const idx = Number(el.dataset.songIndex);
        el.classList.toggle('active', idx === current);
    });
}

function getPlaylistById(id) {
    return playlists.find(pl => pl.id === id) || null;
}

function getSongsInPlaylist(playlistId) {
    if (!playlistId) return [];
    const pl = getPlaylistById(playlistId);
    if (!pl) return [];
    return songs.filter(s => s._playlistId === playlistId);
}

function getSongsWithoutPlaylist() {
    return songs.filter(s => !s._playlistId);
}

function navigateToPlaylist(playlistId) {
    currentPlaylistView = playlistId;
    renderPlaylist();
}

function navigateBackFromPlaylist() {
    currentPlaylistView = null;
    renderPlaylist();
}

function renderPlaylist() {
    epPlaylistList.innerHTML = '';
    
    if (currentPlaylistView) {
        const pl = getPlaylistById(currentPlaylistView);
        const backBtn = document.createElement('div');
        backBtn.className = 'ep-playlist-back';
        backBtn.innerHTML = PLAYLIST_BACK_ICON + '<span class="back-text">返回上级</span>' + (pl ? '<span class="back-path">' + pl.name + '</span>' : '');
        backBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            navigateBackFromPlaylist();
        });
        epPlaylistList.appendChild(backBtn);
        
        const songsInPl = getSongsInPlaylist(currentPlaylistView);
        songsInPl.forEach((song) => {
            const songIdx = songs.indexOf(song);
            const item = document.createElement('div');
            item.className = 'ep-playlist-item' + (songIdx === current ? ' active' : '');
            item.dataset.songIndex = String(songIdx);
            item.dataset.index = String(songIdx);
            
            const iconEl = document.createElement('span');
            iconEl.className = 'ep-item-icon';
            iconEl.innerHTML = PLAYLIST_MUSIC_ICON;
            
            const textEl = document.createElement('span');
            textEl.className = 'ep-item-text';
            textEl.textContent = song.title || getFileStem(song.src);
            
            item.appendChild(iconEl);
            item.appendChild(textEl);
            
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                playSongByIndex(songIdx, true, true);
                epPlaylist.classList.remove('show');
                if (_collapsedOverlayState === 'playlist') _collapsedOverlayState = null;
                updatePanelLayout();
            });
            epPlaylistList.appendChild(item);
        });
    } else {
        playlists.forEach((pl) => {
            const folderItem = document.createElement('div');
            folderItem.className = 'ep-playlist-item folder-item';
            folderItem.dataset.playlistId = pl.id;
            
            const iconEl = document.createElement('span');
            iconEl.className = 'ep-item-icon';
            iconEl.innerHTML = PLAYLIST_FOLDER_ICON;
            
            const textEl = document.createElement('span');
            textEl.className = 'ep-item-text';
            const count = getSongsInPlaylist(pl.id).length;
            textEl.textContent = pl.name + ' (' + count + ')';
            
            folderItem.appendChild(iconEl);
            folderItem.appendChild(textEl);
            
            folderItem.addEventListener('click', (e) => {
                e.stopPropagation();
                navigateToPlaylist(pl.id);
            });
            epPlaylistList.appendChild(folderItem);
        });
        
        const looseSongs = getSongsWithoutPlaylist();
        looseSongs.forEach((song) => {
            const songIdx = songs.indexOf(song);
            const item = document.createElement('div');
            item.className = 'ep-playlist-item' + (songIdx === current ? ' active' : '');
            item.dataset.songIndex = String(songIdx);
            item.dataset.index = String(songIdx);
            
            const iconEl = document.createElement('span');
            iconEl.className = 'ep-item-icon';
            iconEl.innerHTML = PLAYLIST_MUSIC_ICON;
            
            const textEl = document.createElement('span');
            textEl.className = 'ep-item-text';
            textEl.textContent = song.title || getFileStem(song.src);
            
            item.appendChild(iconEl);
            item.appendChild(textEl);
            
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                playSongByIndex(songIdx, true, true);
                epPlaylist.classList.remove('show');
                if (_collapsedOverlayState === 'playlist') _collapsedOverlayState = null;
                updatePanelLayout();
            });
            epPlaylistList.appendChild(item);
        });
    }
}

epListBtn.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = epPlaylist && epPlaylist.classList.contains('show');
    if (isOpen) {
        epPlaylist.classList.remove('show');
        if (_collapsedOverlayState === 'playlist') _collapsedOverlayState = null;
        updatePanelLayout();
        return;
    }
    renderPlaylist();
    if (epEq) epEq.classList.remove('show');
    epPlaylist.classList.add('show');
    _collapsedOverlayState = 'playlist';
    updatePanelLayout();
});

epPlaylistClose.addEventListener('click', e => {
    e.stopPropagation();
    epPlaylist.classList.remove('show');
    currentPlaylistView = null;
    if (_collapsedOverlayState === 'playlist') _collapsedOverlayState = null;
    updatePanelLayout();
});

epPlaylistList.addEventListener('mousemove', (e) => {
    const item = e.target.closest('.ep-playlist-item');
    if (!item || !epPlaylistList.contains(item)) {
        hoveredPlaylistIndex = -1;
        return;
    }
    const idx = Number(item.dataset.index);
    hoveredPlaylistIndex = Number.isFinite(idx) ? idx : -1;
});

epPlaylistList.addEventListener('mouseleave', () => {
    const ctxMenu = document.getElementById('music-context-menu');
    if (ctxMenu && ctxMenu.classList.contains('show')) return;
    hoveredPlaylistIndex = -1;
});

if (epPlaylist) {
    const stopBubble = (e) => {
        if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    };
    const onPlaylistWheel = (e) => {
        stopBubble(e);
        e.preventDefault();
        if (epPlaylistList) epPlaylistList.scrollTop += e.deltaY;
    };
    epPlaylist.addEventListener('wheel', onPlaylistWheel, { passive: false });
    epPlaylist.addEventListener('touchstart', stopBubble, { passive: true });
    epPlaylist.addEventListener('touchmove', stopBubble, { passive: true });
    epPlaylist.addEventListener('touchend', stopBubble, { passive: true });
}

if (epEq) {
    const stopBubble = (e) => {
        if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    };
    const onEqWheel = (e) => {
        stopBubble(e);
        const slider = e && e.target && e.target.closest ? e.target.closest('.ep-eq-slider') : null;
        if (slider) {
            e.preventDefault();
            const step = Number(slider.step) || 0.5;
            const min = Number(slider.min);
            const max = Number(slider.max);
            const cur = Number(slider.value) || 0;
            const dir = e.deltaY < 0 ? 1 : -1;
            const next = Math.max(min, Math.min(max, cur + dir * step));
            if (next !== cur) {
                slider.value = String(next);
                slider.dispatchEvent(new Event('input', { bubbles: true }));
            }
            return;
        }

        // 在 EQ 面板任意位置滚轮：滚动频段区域，但不让页面滚动
        e.preventDefault();
        if (epEqBands) epEqBands.scrollTop += e.deltaY;
    };
    epEq.addEventListener('wheel', onEqWheel, { passive: false });
    epEq.addEventListener('touchstart', stopBubble, { passive: true });
    epEq.addEventListener('touchmove', stopBubble, { passive: true });
    epEq.addEventListener('touchend', stopBubble, { passive: true });
}

if (epEqClose) {
    epEqClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeEQPanel();
    });
}

if (epEqReset) {
    epEqReset.addEventListener('click', (e) => {
        e.stopPropagation();
        initAudioEQ();
        if (_audioCtx && _audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
        resetEQ();
    });
}

const EQ_USER_PRESET_COOKIE_KEY = 'ep_eq_user_presets_v1';
let _eqUserPresets = [];

function _getCookie(name) {
    const n = String(name || '');
    if (!n) return '';
    const parts = String(document.cookie || '').split(';');
    for (const p of parts) {
        const s = p.trim();
        if (!s) continue;
        if (s.startsWith(n + '=')) return s.slice(n.length + 1);
    }
    return '';
}

function _setCookie(name, value, days) {
    const n = String(name || '');
    const v = String(value == null ? '' : value);
    if (!n) return;
    let exp = '';
    const d = Number(days);
    if (Number.isFinite(d) && d > 0) {
        const dt = new Date();
        dt.setTime(dt.getTime() + d * 24 * 60 * 60 * 1000);
        exp = '; expires=' + dt.toUTCString();
    }
    document.cookie = n + '=' + v + exp + '; path=/';
}

function loadUserEQPresetsFromCookie() {
    try {
        const raw = _getCookie(EQ_USER_PRESET_COOKIE_KEY);
        if (!raw) {
            _eqUserPresets = [];
            return _eqUserPresets;
        }
        const json = decodeURIComponent(raw);
        const arr = JSON.parse(json);
        if (!Array.isArray(arr)) {
            _eqUserPresets = [];
            return _eqUserPresets;
        }
        _eqUserPresets = arr.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string' && Array.isArray(p.gains));
    } catch {
        _eqUserPresets = [];
    }
    return _eqUserPresets;
}

function saveUserEQPresetsToCookie() {
    try {
        const json = JSON.stringify(_eqUserPresets || []);
        _setCookie(EQ_USER_PRESET_COOKIE_KEY, encodeURIComponent(json), 365);
    } catch {
        // ignore
    }
}

function _normalizeEQGains(gains) {
    const out = new Array(_eqFreqs.length).fill(0);
    for (let i = 0; i < _eqFreqs.length; i++) {
        const v = Array.isArray(gains) ? gains[i] : 0;
        const num = Number(v);
        out[i] = Number.isFinite(num) ? Math.max(-12, Math.min(12, Math.round(num * 2) / 2)) : 0;
    }
    return out;
}

function _getEQPresetById(id) {
    const pid = String(id || '').trim();
    if (!pid) return null;
    if (pid.startsWith('d:')) {
        const did = pid.slice(2);
        return EQ_PRESETS.find(p => p && p.id === did) || null;
    }
    if (pid.startsWith('u:')) {
        const uid = pid.slice(2);
        return (_eqUserPresets || []).find(p => p && p.id === uid) || null;
    }
    return EQ_PRESETS.find(p => p && p.id === pid) || (_eqUserPresets || []).find(p => p && p.id === pid) || null;
}

function applyEQPresetById(presetId) {
    const p = _getEQPresetById(presetId);
    if (!p || !Array.isArray(p.gains)) return;
    initAudioEQ();
    if (_audioCtx && _audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
    for (let i = 0; i < _eqFreqs.length; i++) {
        const v = p.gains[i];
        setEQBandGain(i, Number.isFinite(Number(v)) ? Number(v) : 0);
    }
    syncEQPanelValues();
}

function _buildEQPresetSelectOptions(selectedValue) {
    if (!epEqPresetSelect) return;
    epEqPresetSelect.innerHTML = '';

    const gDefault = document.createElement('optgroup');
    gDefault.label = '内置预设';
    for (const p of EQ_PRESETS) {
        if (!p || !p.id) continue;
        const opt = document.createElement('option');
        opt.value = 'd:' + p.id;
        opt.textContent = p.name || p.id;
        gDefault.appendChild(opt);
    }
    epEqPresetSelect.appendChild(gDefault);

    const gUser = document.createElement('optgroup');
    gUser.label = '保存的预设';
    const userList = Array.isArray(_eqUserPresets) ? _eqUserPresets : [];
    if (!userList.length) {
        const opt = document.createElement('option');
        opt.value = '__no_user__';
        opt.textContent = '（无）';
        opt.disabled = true;
        gUser.appendChild(opt);
    } else {
        for (const p of userList) {
            if (!p || !p.id) continue;
            const opt = document.createElement('option');
            opt.value = 'u:' + p.id;
            opt.textContent = p.name || p.id;
            gUser.appendChild(opt);
        }
    }
    epEqPresetSelect.appendChild(gUser);

    if (selectedValue) {
        epEqPresetSelect.value = selectedValue;
    }
    if (!epEqPresetSelect.value || epEqPresetSelect.value === '__no_user__') {
        epEqPresetSelect.value = 'd:treble';
    }
}

function _isUserPresetValue(v) {
    const s = String(v || '');
    return s.startsWith('u:');
}

function updateEQPresetSaveButtonState() {
    if (!epEqPresetSelect || !epEqPresetSave) return;
    const v = epEqPresetSelect.value;
    if (_isUserPresetValue(v)) {
        epEqPresetSave.textContent = '删除';
        epEqPresetSave.title = '删除预设';
        epEqPresetSave.classList.add('danger');
    } else {
        epEqPresetSave.textContent = '保存';
        epEqPresetSave.title = '保存预设';
        epEqPresetSave.classList.remove('danger');
    }
}

function initEQPresetUI() {
    if (!epEqPresetSelect || !epEqPresetLoad || !epEqPresetSave) return;
    if (epEqPresetSelect.dataset.inited === '1') return;
    epEqPresetSelect.dataset.inited = '1';

    loadUserEQPresetsFromCookie();
    _buildEQPresetSelectOptions('d:treble');
    updateEQPresetSaveButtonState();

    epEqPresetSelect.addEventListener('change', () => {
        updateEQPresetSaveButtonState();
    });

    epEqPresetLoad.addEventListener('click', (e) => {
        e.stopPropagation();
        applyEQPresetById(epEqPresetSelect.value);
    });

    epEqPresetSave.addEventListener('click', (e) => {
        e.stopPropagation();
        const selected = epEqPresetSelect.value;

        if (_isUserPresetValue(selected)) {
            const p = _getEQPresetById(selected);
            const name = p ? (p.name || p.id) : '';
            if (!p) return;
            const ok = confirm('确认删除 EQ 预设：' + name + ' ？');
            if (!ok) return;
            const uid = String(p.id || '');
            _eqUserPresets = (_eqUserPresets || []).filter(x => x && x.id !== uid);
            saveUserEQPresetsToCookie();
            _buildEQPresetSelectOptions('d:treble');
            updateEQPresetSaveButtonState();
            return;
        }

        const tip = '使用 Cookie 保存自定义 EQ 调节预设。\n请输入预设名称：';
        const presetName = prompt(tip, 'EQ 预设');
        if (presetName == null) return;
        const name = String(presetName).trim();
        if (!name) return;

        const existing = (_eqUserPresets || []).find(p => p && String(p.name || '').trim() === name);
        if (existing) {
            const overwrite = confirm('已存在同名预设：' + name + '，是否覆盖？');
            if (!overwrite) return;
            existing.gains = _normalizeEQGains(_eqGains);
        } else {
            const id = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
            const preset = { id, name, gains: _normalizeEQGains(_eqGains) };
            _eqUserPresets = Array.isArray(_eqUserPresets) ? _eqUserPresets : [];
            _eqUserPresets.push(preset);
        }

        saveUserEQPresetsToCookie();
        const saved = (_eqUserPresets || []).find(p => p && String(p.name || '').trim() === name);
        const targetValue = saved ? ('u:' + saved.id) : 'd:treble';
        _buildEQPresetSelectOptions(targetValue);
        updateEQPresetSaveButtonState();
    });
}

function _coerceEQPresetSelectValue(presetId) {
    const pid = String(presetId || '').trim();
    if (!pid) return '';
    if (pid.startsWith('d:') || pid.startsWith('u:')) return pid;
    if (EQ_PRESETS.some(p => p && p.id === pid)) return 'd:' + pid;
    if ((_eqUserPresets || []).some(p => p && p.id === pid)) return 'u:' + pid;
    return pid;
}

function autoLoadEQPresetFromConfig() {
    const cfg = MUSIC_PLAYER_CONFIG || {};
    if (cfg.autoLoadEqPreset !== true) return;
    const presetId = String(cfg.autoLoadEqPresetId || '').trim();
    if (!presetId) return;

    const p = _getEQPresetById(presetId);
    if (!p) return;

    const selectValue = _coerceEQPresetSelectValue(presetId);
    if (epEqPresetSelect && selectValue) {
        epEqPresetSelect.value = selectValue;
        updateEQPresetSaveButtonState();
    }
    applyEQPresetById(selectValue || presetId);
}

setSong(0);
if (!songs.length) playBtn.disabled = true;
setupPlayerContextMenuEvents();
initEQPresetUI();
autoLoadEQPresetFromConfig();

window.__bluedreamMiniMusic = {
    ensureStyles() {
        if (_dynamicMusicStyleEl && !_dynamicMusicStyleEl.isConnected) {
            document.head.appendChild(_dynamicMusicStyleEl);
        }
        updateSongTitleScroll();
    },
    getLyricState() {
        return getCurrentLyricState();
    },
    getProgressDropInfo() {
        const wrap = epProgressBar ? epProgressBar.parentElement : null;
        return {
            panelOpen: expandPanel.classList.contains('open'),
            barRect: epProgressBar ? epProgressBar.getBoundingClientRect() : null,
            wrapRect: wrap ? wrap.getBoundingClientRect() : null,
            musicRect: music ? music.getBoundingClientRect() : null,
        };
    },
    setPetDragHover(active) {
        const next = Boolean(active);
        if (petDragHoverActive === next) return;
        petDragHoverActive = next;
        expandPanel.dataset.petDragHover = next ? '1' : '0';
        music.dataset.petDragHover = next ? '1' : '0';
        if (next) {
            if (isMobile() && !music.classList.contains('expanded')) {
                if (_petSavedMobileExpanded === null) _petSavedMobileExpanded = mobileExpanded;
                mobileExpanded = true;
                music.classList.add('expanded');
                setToggleBtnIcon(true);
                updateMobilePanelVisibility();
            }
            if (!expandPanel.classList.contains('open')) {
                restoreCollapsedOverlayState();
                expandPanel.classList.add('open');
                music.classList.add('panel-open');
                music.classList.add('hover-active');
                expandBtn.classList.add('active');
                expandBtn.title = '收起歌词';
                music.style.width = '';
                music.style.background = '';
                showNoteIcon(false);
                updateSongTitleScroll();
            }
            updatePanelLayout();
            updateLyric(audio.currentTime || 0, true);
            if (audio.duration && isFinite(audio.duration)) {
                epTimeCur.textContent = formatTime(audio.currentTime);
                epTimeDur.textContent = formatTime(audio.duration);
                epProgressFill.style.width = ((audio.currentTime / audio.duration) * 100) + '%';
            }
        } else if (!petPerchedActive) {
            if (_petSavedMobileExpanded === false && isMobile()) {
                music.classList.remove('expanded');
                setToggleBtnIcon(false);
                mobileExpanded = false;
                updateMobilePanelVisibility();
            }
            _petSavedMobileExpanded = null;
            if (!panelOpen) {
                rememberCollapsedOverlayState();
                expandPanel.classList.remove('open');
                music.classList.remove('panel-open');
                expandBtn.classList.remove('active');
                expandBtn.title = '展开歌词';
                updatePanelLayout();
                if (!isLocked && !isMobile()) {
                    _checkPlayerAreaLeave();
                }
            }
        }
    },
    setPetPerched(perched) {
        const next = Boolean(perched);
        if (petPerchedActive === next) return;
        petPerchedActive = next;
        expandPanel.dataset.petPerched = next ? '1' : '0';
        music.dataset.petPerched = next ? '1' : '0';
        if (next) {
            if (isMobile() && !music.classList.contains('expanded')) {
                if (_petSavedMobileExpanded === null) _petSavedMobileExpanded = mobileExpanded;
                mobileExpanded = true;
                music.classList.add('expanded');
                setToggleBtnIcon(true);
                updateMobilePanelVisibility();
            }
            if (!expandPanel.classList.contains('open')) {
                restoreCollapsedOverlayState();
                expandPanel.classList.add('open');
                music.classList.add('panel-open');
                music.classList.add('hover-active');
                expandBtn.classList.add('active');
                expandBtn.title = '收起歌词';
                music.style.width = '';
                music.style.background = '';
                showNoteIcon(false);
            }
            updatePanelLayout();
            emitLyricState();
        } else {
            if (_petSavedMobileExpanded === false && isMobile() && !panelOpen) {
                music.classList.remove('expanded');
                setToggleBtnIcon(false);
                mobileExpanded = false;
                updateMobilePanelVisibility();
            }
            _petSavedMobileExpanded = null;
            if (!panelOpen && !petDragHoverActive) {
                rememberCollapsedOverlayState();
                expandPanel.classList.remove('open');
                music.classList.remove('panel-open');
                expandBtn.classList.remove('active');
                expandBtn.title = '展开歌词';
                updatePanelLayout();
                if (!isLocked && !isMobile()) {
                    _checkPlayerAreaLeave();
                }
            } else {
                updatePanelLayout();
                updateLyric(audio.currentTime || 0, true);
            }
        }
    },
    setLoading(label) {
        if (songs.length) return;
        setSongTitleText(label || '正在同步歌单...');
        songLyric.textContent = 'Loading...';
    },
    setEmptyError(label) {
        if (songs.length) return;
        setSongTitleText(label || '歌单同步失败');
        songLyric.textContent = '请检查歌单 ID 或网络';
    },
    appendRemoteTracks(remoteTracks, remotePlaylists = []) {
        const wasEmpty = songs.length === 0;
        for (const pl of remotePlaylists) {
            if (!pl || !pl.id) continue;
            if (!playlists.some((existing) => existing.id === pl.id)) {
                playlists.push({
                    id: pl.id,
                    name: pl.name || pl.id,
                    files: [],
                });
            }
        }
        for (const track of remoteTracks || []) {
            if (!track || !track.src) continue;
            songs.push({
                title: [track.title, track.artist].filter(Boolean).join(' · '),
                cover: track.cover || MUSIC_PLAYER_CONFIG.defaultCover,
                src: track.src,
                _encodedSrc: toAbsoluteUrl(track.src),
                lyric: track.lyrics || '',
                lyricFile: track.lyricFile,
                _lyricLoaded: !track.lyricFile || Boolean(track.lyrics),
                _explicitTitle: Boolean(track.title),
                _explicitCover: Boolean(track.cover),
                _metaLoaded: Boolean(track.skipId3),
                _metaLoading: false,
                _coverObjectUrl: null,
                _file: track.src,
                _playlistId: track.playlistId || null,
            });
        }
        playBtn.disabled = songs.length === 0;
        if (wasEmpty && songs.length > 0) {
            setSong(0);
        }
        if (epPlaylist && epPlaylist.classList.contains('show')) {
            renderPlaylist();
        }
        blogPlayerHost?.dispatchEvent(new CustomEvent('bluedream:music-tracks-updated'));
    }
};
