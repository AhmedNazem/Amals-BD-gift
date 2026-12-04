import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { db } from './db.js';
import { prepareStorage, processImage } from './media.js';
import { GalleryService } from './gallery.service.js';
await prepareStorage();
await db.gallerySettings.upsert({
  where: { id: 'main' },
  update: {},
  create: {
    id: 'main',
    statement: 'A quiet place for things that bloom.\nDrawings, little worlds, and everything in between.',
    statementAr: 'مساحة هادئة للأشياء التي تُزهر.\nرسومات، وعوالم صغيرة، وكل ما بينهما.',
    letter:
      'Dear Amal,\n\nA small space for your art, and all the beautiful things you have yet to make. Happy birthday.\n\nThis is a sample dedication. Its sender can edit it in the private artist space.',
    letterAr:
      'إلى أمل،\n\nمساحة صغيرة لفنك، ولكل الأشياء الجميلة التي لم ترسميها بعد. كل عام وأنتِ بخير.\n\nهذا نص تجريبي يمكن تعديله من مساحة الفنانة الخاصة.',
    signature: 'With warm wishes',
  },
});
const studies = [
  {
    slug: 'a-rose-in-the-quiet',
    title: 'A rose in the quiet',
    titleAr: 'وردة في السكون',
    alt: 'A graphite rose with softly blushed petals on textured paper',
    altAr: 'وردة مرسومة بالجرافيت ببتلات وردية خافتة على ورق محبب',
    description:
      'A study of the small things that ask us to slow down. Petal after petal, a quiet kind of unfolding.',
    descriptionAr: 'دراسة للأشياء الصغيرة التي تدعونا للتمهل. بتلة بعد أخرى، تفتّح هادئ.',
    medium: 'Graphite & soft pastel on paper',
    mediumAr: 'جرافيت وباستيل ناعم على ورق',
    dimensions: '40 × 60 cm',
    price: '180',
    currency: 'USD',
    motif: 'rose',
    file: 'rose-study.png',
  },
  {
    slug: 'the-way-leaves-listen',
    title: 'The way leaves listen',
    titleAr: 'هكذا تُصغي الأوراق',
    alt: 'Fan shaped ginkgo leaves in soft charcoal and silver washes',
    altAr: 'أوراق جنكة مروحية بالفحم وغسلات فضية',
    description:
      'A branch caught between movement and stillness. An imagined botanical conversation in charcoal.',
    descriptionAr: 'غصن بين الحركة والسكون. حوار نباتي متخيل بالفحم.',
    medium: 'Charcoal & ink on cotton paper',
    mediumAr: 'فحم وحبر على ورق قطني',
    dimensions: '45 × 45 cm',
    price: '145',
    currency: 'USD',
    motif: 'leaf',
    file: 'leaf-study.png',
  },
  {
    slug: 'a-little-nocturne',
    title: 'A little nocturne',
    titleAr: 'لحن ليلي صغير',
    alt: 'A crescent moon over a silver lake and flowing charcoal reeds',
    altAr: 'هلال فوق بحيرة فضية وقصب مرسوم بالفحم',
    description:
      'If a melody could settle on paper, perhaps it would look a little like this. A landscape for listening.',
    descriptionAr: 'لو استقر لحن على الورق، ربما بدا هكذا. مشهد للإصغاء.',
    medium: 'Graphite & charcoal on paper',
    mediumAr: 'جرافيت وفحم على ورق',
    dimensions: '60 × 40 cm',
    price: '220',
    currency: 'USD',
    motif: 'music',
    file: 'nocturne-study.png',
  },
];
for (const [order, study] of studies.entries()) {
  if (await db.artwork.findUnique({ where: { slug: study.slug } })) continue;
  const id = crypto.randomUUID();
  await db.imageAsset.create({ data: { id, originalKey: `staging/${id}/original` } });
  const bytes = await readFile(path.resolve('../../assets/studies', study.file));
  await processImage(id, bytes);
  const { file: _file, ...data } = study;
  const work = await db.artwork.create({ data: { ...data, sizeOptions:order===0?[{dimensions:"50 × 75 cm",price:"245"}]:[], order, imageId: id, sample: true } });
  await new GalleryService().publish(work.id, work.revision, true, 'local-seed');
}
console.log('Three original generated studies seeded. Existing works and private settings preserved.');
await db.$disconnect();
