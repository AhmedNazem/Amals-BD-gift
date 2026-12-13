import { Controller, Get, Post, Req, Body, BadRequestException, NotFoundException } from '@nestjs/common';
import {z} from 'zod';
import type { Request } from 'express';
import { ownerSession } from './owner.js';
import { markOpened, previewCollection, previewNote, receivedNotes, todaysNote,noteTimeZone } from './notes.js';
import { isNoteRecipient } from './policy.js';
import { ownerEmail } from './config.js';
import {nextNoteRefresh} from './note-sequence.js';
import {reviewNotes} from './note-review.js';
import {local} from './config.js';

/** Daily notes for the artist. Like the private letter, other roles get a 404. */
async function artist(req: Request) {
  const { owner, user } = await ownerSession(req);
  if (owner.role !== 'artist') throw new NotFoundException();
  return isNoteRecipient(user.email, ownerEmail);
}

@Controller('v1/admin/notes')
export class NotesController {
  /** On this computer: the private draft file. Live: the loaded notes, for the other studio account only, so Amal cannot read ahead. */
  @Get('review') async review(@Req() req:Request){
    const recipient=await artist(req);
    if(local)return {notes:await reviewNotes()};
    if(recipient)throw new NotFoundException();
    return {notes:await previewCollection()};
  }
  @Get('review/available') async available(@Req() req:Request){
    const recipient=await artist(req);
    return {available:local||!recipient};
  }
  @Get('today') async today(@Req() req: Request) {
    const recipient=await artist(req);
    const now=new Date();
    const refreshAt=nextNoteRefresh(now,noteTimeZone);
    return { note: recipient ? await todaysNote(now) : await previewNote(now),refreshAt,refreshAfterMs:Date.parse(refreshAt)-now.getTime() };
  }
  @Post('today/opened') async opened(@Req() req: Request,@Body() body:unknown) {
    if(!(await artist(req)))return { ok: true, preview: true };
    const parsed=z.object({day:z.iso.date().optional()}).safeParse(body??{});
    if(!parsed.success)throw new BadRequestException('Invalid note day.');
    await markOpened(new Date(),parsed.data.day);
    return { ok: true };
  }
  @Get() async received(@Req() req: Request) {
    await artist(req);
    return { notes: await receivedNotes() };
  }
}
