import request from './request'
import type { LogQuery, OperateLog, PageResult } from '@/types/blog'

/** 分页查询操作日志，GET /log/page */
export function pageLogs(params: LogQuery) {
  return request.get<PageResult<OperateLog>>('/log/page', { params })
}
