<template>
  <header class="nav-card">
    <!-- Logo -->
    <router-link to="/" class="nav-logo">
      <span class="logo-mark">
        <svg viewBox="0 0 24 24" stroke="#fff" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
      </span>
      个人博客
    </router-link>

    <!-- 导航 -->
    <nav class="nav-links">
      <router-link to="/"><svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V21a1 1 0 01-1 1h-5v-7h-6v7H4a1 1 0 01-1-1V9.5z"/></svg>首页</router-link>
      <router-link to="/articles"><svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v4H4zM4 10h16v4H4zM4 16h10v4H4z"/></svg>文章</router-link>
      <router-link to="/archive"><svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>归档</router-link>
      <router-link to="/tags"><svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82zM7 7h.01"/></svg>标签</router-link>
      <router-link to="/about"><svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>关于</router-link>
    </nav>

    <!-- 搜索框 -->
    <div class="nav-search">
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>
      <input type="text" placeholder="搜索..." />
      <kbd>Ctrl K</kbd>
    </div>

    <!-- 后台 -->
    <a href="/admin.html" class="nav-admin">后台 →</a>
  </header>
</template>

<script setup lang="ts"></script>

<style scoped>
.icon { width: 14px; height: 14px; }
.icon-sm { width: 12px; height: 12px; }

/* 顶栏 */
.nav-card {
  background: rgba(255,255,255,0.12);
  backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.22);
  border-radius: 20px;
  box-shadow: 0 4px 18px rgba(0,0,0,.15);
  display: flex; align-items: center;
  height: 58px; padding: 0 22px; gap: 28px;
}
.nav-logo { font-weight: 700; font-size: 16px; color: #fff; display: flex; align-items: center; gap: 8px; text-decoration: none; }
.nav-logo .logo-mark {
  width: 24px; height: 24px; border-radius: 7px;
  background: rgba(255,255,255,0.25); border: 1px solid rgba(255,255,255,0.35);
  display: flex; align-items: center; justify-content: center;
}
.nav-links { display: flex; gap: 22px; font-size: 13px; color: rgba(255,255,255,0.75); list-style: none; margin: 0; padding: 0; }
.nav-links a { display: flex; align-items: center; gap: 5px; padding-bottom: 2px; text-decoration: none; color: inherit; }
.nav-links a.router-link-active { color: #fff; font-weight: 500; border-bottom: 2px solid rgba(255,255,255,0.85); }
.nav-links a:hover { color: #fff; }

.nav-search {
  margin-left: auto; display: flex; align-items: center;
  background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.18); border-radius: 10px;
  padding: 0 12px; height: 32px; width: 200px;
  transition: all .2s;
}
.nav-search:focus-within { background: rgba(255,255,255,0.2); }
.nav-search input { flex: 1; border: none; outline: none; background: transparent; font-size: 13px; color: #fff; }
.nav-search input::placeholder { color: rgba(255,255,255,0.5); }
.nav-search kbd { font-size: 10px; color: rgba(255,255,255,0.5); border: 1px solid rgba(255,255,255,0.3); border-radius: 4px; padding: 1px 5px; margin-left: 6px; background: rgba(0,0,0,0.2); }

.nav-admin { font-size: 12px; color: rgba(255,255,255,0.65); text-decoration: none; transition: color .2s; }
.nav-admin:hover { color: #fff; }
</style>
