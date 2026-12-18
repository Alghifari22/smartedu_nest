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
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { resolve } from 'node:path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { validationPipe } from '../common/validation.pipe';
import { CreateModulDto } from './dto/create-modul.dto';
import { UpdateModulDto } from './dto/update-modul.dto';
import { ModulService } from './modul.service';
import { modulFileOptions, validateFileSize } from './upload.config';

@Controller('modul')
@Dependencies(ModulService)
export class ModulController {
  constructor(modulService) {
    this.modulService = modulService;
  }

  // ---------- Endpoint publik ----------
  @Get()
  findAll() {
    return this.modulService.findAll();
  }

  @Get(':id')
  @Bind(Param('id'))
  findOne(id) {
    return this.modulService.findOne(id);
  }

  @Get(':id/file')
  @Bind(Param('id'), Res())
  async showFile(id, response) {
    const modul = await this.modulService.findFile(id);
    response.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(modul.file_name)}"`,
    );
    return response.sendFile(resolve(modul.file));
  }

  // ---------- Endpoint yang wajib login ----------
  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', modulFileOptions))
  @Bind(Body(validationPipe(CreateModulDto)), UploadedFile())
  create(body, file) {
    validateFileSize(file);
    return this.modulService.create(body, file);
  }

  @Post(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', modulFileOptions))
  @Bind(Param('id'), Body(validationPipe(UpdateModulDto)), UploadedFile())
  updateFromForm(id, body, file) {
    validateFileSize(file);
    return this.modulService.update(id, body, file);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', modulFileOptions))
  @Bind(Param('id'), Body(validationPipe(UpdateModulDto)), UploadedFile())
  update(id, body, file) {
    validateFileSize(file);
    return this.modulService.update(id, body, file);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Bind(Param('id'))
  remove(id) {
    return this.modulService.remove(id);
  }
}
