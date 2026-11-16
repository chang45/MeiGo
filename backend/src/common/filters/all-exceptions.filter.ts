import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

/**
 * 全局异常过滤器：统一把异常转换为 { code, message, data }。
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = '服务器内部错误';
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      message =
        typeof res === 'string'
          ? res
          : (res as { message?: string | string[] }).message ?? exception.message;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    if (exception instanceof HttpException) {
      this.logger.warn(`${status} ${Array.isArray(message) ? message.join('，') : message}`);
    } else {
      this.logger.error(exception);
    }
    response.status(status).json({ code: status, message, data: null });
  }
}
