import { ApiProperty } from '@nestjs/swagger';

/** 所有成功响应共用的外层结构。 */
export class ApiEnvelopeDto {
  @ApiProperty({ example: 0 })
  code!: number;

  @ApiProperty({ example: 'success' })
  message!: string;

  @ApiProperty({ description: '业务数据，具体类型见各接口' })
  data!: unknown;
}
