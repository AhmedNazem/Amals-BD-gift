import { Controller, Get, Post, Req, Body, BadRequestException, NotFoundException } from '@nestjs/common';
import {z} from 'zod';
import type { Request } from 'express';
import { ownerSession } from './owner.js';
import { markOpened, receivedNotes, todaysNote,noteTimeZone } from './notes.js';
import {nextNoteRefresh} from './note-sequence.js';
import {reviewNotes} from './note-review.js';

/** Daily notes for the artist. Like the private letter, other roles get a 404. */
async function artist(req: Request) {
  const { owner } = await ownerSession(req);
  if (owner.role !== 'artist') throw new NotFoundException();
}

@Controller('v1/admin/notes')
export class NotesController {
  @Get('review') async review(@Req() req:Request){
    await artist(req);
    return {notes:await reviewNotes()};
  }
  @Get('today') async today(@Req() req: Request) {
    await artist(req);
    const now=new Date();
    const refreshAt=nextNoteRefresh(now,noteTimeZone);
    return { note: await todaysNote(now),refreshAt,refreshAfterMs:Date.parse(refreshAt)-now.getTime() };
  }
  @Post('today/opened') async opened(@Req() req: Request,@Body() body:unknown) {
    await artist(req);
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
