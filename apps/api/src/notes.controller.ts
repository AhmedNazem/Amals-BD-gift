import { Controller, Get, Post, Req, NotFoundException } from '@nestjs/common';
import type { Request } from 'express';
import { ownerSession } from './owner.js';
import { markOpened, receivedNotes, todaysNote } from './notes.js';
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
    return { note: await todaysNote() };
  }
  @Post('today/opened') async opened(@Req() req: Request) {
    await artist(req);
    await markOpened();
    return { ok: true };
  }
  @Get() async received(@Req() req: Request) {
    await artist(req);
    return { notes: await receivedNotes() };
  }
}
