import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const guestRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/guest/Home.vue'),
    meta: { title: '首页' },
  },
  {
    path: '/articles',
    name: 'ArticleList',
    component: () => import('@/views/guest/ArticleList.vue'),
    meta: { title: '文章列表' },
  },
  {
    path: '/articles/:id',
    name: 'ArticleDetail',
    component: () => import('@/views/guest/ArticleDetail.vue'),
    meta: { title: '文章详情' },
  },
  {
    path: '/archive',
    name: 'Archive',
    component: () => import('@/views/guest/Archive.vue'),
    meta: { title: '归档' },
  },
  {
    path: '/tags/:tagId',
    name: 'Tag',
    component: () => import('@/views/guest/Tag.vue'),
    meta: { title: '标签' },
  },
  {
    path: '/categories/:catId',
    name: 'Category',
    component: () => import('@/views/guest/Category.vue'),
    meta: { title: '分类' },
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/guest/Search.vue'),
    meta: { title: '搜索' },
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('@/views/guest/About.vue'),
    meta: { title: '关于' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes: guestRoutes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} - 个人博客`
  }
})

export default router
