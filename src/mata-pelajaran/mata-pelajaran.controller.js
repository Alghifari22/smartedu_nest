import {
  Bind,
  Body,
  Controller,
  Delete,
  Dependencies,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { CreateMataPelajaranDto } from './dto/create-mata-pelajaran.dto';
import { UpdateMataPelajaranDto } from './dto/update-mata-pelajaran.dto';
import { MataPelajaranService } from './mata-pelajaran.service';

@Controller('mata-pelajaran')
@UseGuards(JwtAuthGuard)
@Dependencies(MataPelajaranService)
export class MataPelajaranController {
  constructor(mataPelajaranService) {
    this.mataPelajaranService = mataPelajaranService;
  }

  @Get()
  findAll() {
    return this.mataPelajaranService.findAll();
  }

  @Post()
  @Bind(Req(), Body(validationPipe(CreateMataPelajaranDto)))
  create(request, body) {
    return this.mataPelajaranService.create(body, request.user.sub);
  }

  @Get(':id')
  @Bind(Req(), Param('id'))
  findOne(request, id) {
    return this.mataPelajaranService.findOne(id, request.user.sub);
  }

  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @Bind(Req(), Param('id'), Body(validationPipe(UpdateMataPelajaranDto)))
  updateFromForm(request, id, body) {
    return this.mataPelajaranService.update(id, body, request.user.sub);
  }

  @Patch(':id')
  @Bind(Req(), Param('id'), Body(validationPipe(UpdateMataPelajaranDto)))
  update(request, id, body) {
    return this.mataPelajaranService.update(id, body, request.user.sub);
  }

  @Delete(':id')
  @Bind(Req(), Param('id'))
  remove(request, id) {
    return this.mataPelajaranService.remove(id, request.user.sub);
  }
}
