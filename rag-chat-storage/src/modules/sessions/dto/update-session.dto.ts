import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional, MaxLength } from 'class-validator';

export class UpdateSessionDto {
  @ApiProperty({
    description: 'New title for the session',
    example: 'Updated Chat Session Title',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  title?: string;

  @ApiProperty({
    description: 'Mark session as favorite',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isFavorite?: boolean;
}


