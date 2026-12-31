import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { getToken } from '@/utils/auth'

const adminRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'AdminLogin',
    component: () => import('@/views/admin/Login.vue'),
    meta: { title: '登录', public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/admin/Dashboard.vue'), meta: { title: '仪表盘' } },
      { path: 'articles', name: 'ArticleList', component: () => import('@/views/admin/ArticleList.vue'), meta: { title: '文章管理' } },
      { path: 'articles/new', name: 'ArticleNew', component: () => import('@/views/admin/ArticleEdit.vue'), meta: { title: '写文章' } },
      { path: 'articles/edit/:id', name: 'ArticleEdit', component: () => import('@/views/admin/ArticleEdit.vue'), meta: { title: '编辑文章' } },
      { path: 'categories', name: 'Category', component: () => import('@/views/admin/Category.vue'), meta: { title: '分类管理' } },
      { path: 'series', name: 'Series', component: () => import('@/views/admin/Series.vue'), meta: { title: '合集管理' } },
      { path: 'music', name: 'Music', component: () => import('@/views/admin/Music.vue'), meta: { title: '音乐管理' } },
      { path: 'tags', name: 'Tag', component: () => import('@/views/admin/Tag.vue'), meta: { title: '标签管理' } },
      { path: 'comments', name: 'Comment', component: () => import('@/views/admin/Comment.vue'), meta: { title: '评论管理' } },
      { path: 'logs', name: 'Log', component: () => import('@/views/admin/Log.vue'), meta: { title: '操作日志' } },
      { path: 'profile', name: 'Profile', component: () => import('@/views/admin/Profile.vue'), meta: { title: '个人资料' } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes: adminRoutes,
})

router.beforeEach((to, _from, next) => {
  const token = getToken()
  if (!token && !to.meta.public) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

router.afterEach((to) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} - 博客后台`
  }
})

export default router
