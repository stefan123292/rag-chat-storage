import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiParam,
} from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { QueryMessageDto } from './dto/query-message.dto';

@ApiTags('messages')
@ApiSecurity('api-key')
@Controller('api/sessions/:sessionId/messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @ApiOperation({ summary: 'Add a message to a chat session' })
  @ApiParam({ name: 'sessionId', description: 'Session UUID' })
  @ApiResponse({
    status: 201,
    description: 'Message successfully created',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @Body() createMessageDto: CreateMessageDto,
  ) {
    return this.messagesService.create(sessionId, createMessageDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all messages from a chat session' })
  @ApiParam({ name: 'sessionId', description: 'Session UUID' })
  @ApiResponse({
    status: 200,
    description: 'Messages retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Session not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @Query() query: QueryMessageDto,
  ) {
    return this.messagesService.findAllBySession(sessionId, query);
  }
}


