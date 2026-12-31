import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import NovaLayout from '@/layouts/NovaLayout.vue'
import FeaturedPanel from '@/components/nova/FeaturedPanel.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: NovaLayout,
    children: [
      {
        path: '',
        name: 'Home',
        components: {
          default: () => import('@/views/guest/Home.vue'),
          panel: FeaturedPanel,
        },
        meta: { title: '首页' },
      },
      {
        path: 'articles',
        name: 'ArticleList',
        component: () => import('@/views/guest/ArticleList.vue'),
        meta: { title: '文章列表', wide: true },
      },
      {
        path: 'articles/:id',
        name: 'ArticleDetail',
        component: () => import('@/views/guest/ArticleDetail.vue'),
        meta: { title: '文章详情', wide: true },
      },
      {
        path: 'archive',
        name: 'Archive',
        component: () => import('@/views/guest/Archive.vue'),
        meta: { title: '归档', wide: true },
      },
      {
        path: 'tags/:tagId',
        name: 'Tag',
        component: () => import('@/views/guest/Tag.vue'),
        meta: { title: '标签', wide: true },
      },
      {
        path: 'categories/:catId',
        name: 'Category',
        component: () => import('@/views/guest/Category.vue'),
        meta: { title: '分类', wide: true },
      },
      {
        path: 'series/:seriesId',
        name: 'SeriesDetail',
        component: () => import('@/views/guest/SeriesDetail.vue'),
        meta: { title: '合集', wide: true },
      },
      {
        path: 'search',
        name: 'Search',
        component: () => import('@/views/guest/Search.vue'),
        meta: { title: '搜索', wide: true },
      },
      {
        path: 'about',
        name: 'About',
        component: () => import('@/views/guest/About.vue'),
        meta: { title: '关于', wide: true },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} - NovaBlog`
  }
})

export default router
