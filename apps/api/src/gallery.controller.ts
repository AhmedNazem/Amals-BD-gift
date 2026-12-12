import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  Req,
  Res,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { GalleryService } from './gallery.service.js';
import { ownerSession } from './owner.js';
import { db } from './db.js';
import { beginUpload, processImage, mediaObject } from './media.js';
import { mediaCache } from './image-variants.js';
import { revisionFrom } from './request-shape.js';
@Controller('v1')
export class GalleryController {
  constructor(@Inject(GalleryService) private readonly gallery: GalleryService) {}
  @Get('health') health() {
    return { ok: true };
  }
  @Get('gallery') all() {
    return this.gallery.gallery();
  }
  @Get('artworks') list(@Query('offset') offset = '0', @Query('limit') limit = '24') {
    return this.gallery.list(Number(offset) || 0, Number(limit) || 24);
  }
  @Get('artworks/:slug') work(@Param('slug') slug: string) {
    return this.gallery.published(slug);
  }
  @Get('admin/session') async session(@Req() req: Request) {
    const data = await ownerSession(req);
    return {
      name: data.user.name,
      email: data.user.email,
      emailVerified: data.user.emailVerified,
      role: data.owner.role,
    };
  }
  @Get('admin/artworks') async admin(@Req() req: Request, @Query('offset') offset = '0') {
    await ownerSession(req);
    return this.gallery.adminList(Math.max(0, Number(offset) || 0));
  }
  @Get('admin/room') async studio(@Req() req:Request) {
    await ownerSession(req);return this.gallery.studio();
  }
  @Patch('admin/room') async editStudio(@Req() req:Request,@Body() body:unknown) {
    const {user}=await ownerSession(req);return this.gallery.editStudio(body,user.id);
  }
  @Get('admin/settings') async getSettings(@Req() req: Request) {
    await ownerSession(req);
    const s = await db.gallerySettings.findUniqueOrThrow({ where: { id: 'main' } });
    const { publicSettings } = await import('./gallery.service.js');
    return publicSettings(s);
  }
  @Post('admin/artworks') async create(@Req() req: Request, @Body() body: unknown) {
    const { user } = await ownerSession(req);
    return this.gallery.save(body, user.id);
  }
  @Patch('admin/artworks/:id') async edit(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const { user } = await ownerSession(req);
    return this.gallery.save(body, user.id, id);
  }
  @Post('admin/artworks/:id/publication') async publication(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: { revision: number; publish: boolean },
  ) {
    const { user } = await ownerSession(req);
    const revision = revisionFrom(body);
    if (typeof body.publish !== 'boolean') throw new BadRequestException();
    return this.gallery.publish(id, revision, body.publish, user.id);
  }
  @Post('admin/reorder') async reorder(@Req() req: Request, @Body() body: unknown) {
    const { user } = await ownerSession(req);
    return this.gallery.reorder(body, user.id);
  }
  @Delete('admin/artworks/:id') async remove(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: { revision: number },
  ) {
    const { user } = await ownerSession(req);
    return this.gallery.remove(id, revisionFrom(body), user.id);
  }
  @Patch('admin/settings') async settings(@Req() req: Request, @Body() body: unknown) {
    const { user } = await ownerSession(req);
    return this.gallery.settings(body, user.id);
  }
  @Get('admin/letter') async letter(@Req() req: Request) {
    const { owner } = await ownerSession(req);
    if (owner.role !== 'artist') throw new NotFoundException();
    return this.gallery.letter();
  }
  @Patch('admin/letter') async editLetter(@Req() req: Request, @Body() body: unknown) {
    const { user, owner } = await ownerSession(req);
    if (owner.role !== 'artist') throw new NotFoundException();
    return this.gallery.letter(body, user.id);
  }
  @Post('admin/uploads') async upload(@Req() req: Request, @Body() body: { contentType: string }) {
    await ownerSession(req);
    return beginUpload(body.contentType);
  }
  @Post('admin/uploads/:id/complete') async complete(@Req() req: Request, @Param('id') id: string) {
    await ownerSession(req);
    return processImage(id);
  }
  @Get('media/:id/:variant') async media(
    @Param('id') id: string,
    @Param('variant') variant: string,
    @Res() res: Response,
  ) {
    return this.sendMedia(id, variant, res);
  }
  @Get('admin/media/:id/:variant') async privateMedia(
    @Req() req: Request,
    @Param('id') id: string,
    @Param('variant') variant: string,
    @Res() res: Response,
  ) {
    await ownerSession(req);
    return this.sendMedia(id, variant, res, true);
  }
  private async sendMedia(id: string, variant: string, res: Response, admin = false) {
    const object = await mediaObject(id, variant, admin);
    res.setHeader('Content-Type', 'image/webp');
    for (const [name, value] of Object.entries(mediaCache(admin))) res.setHeader(name, value);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(Buffer.from(await object.Body!.transformToByteArray()));
  }
}
