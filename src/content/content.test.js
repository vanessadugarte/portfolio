import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { heroCategoryFigures } from './heroFigures.js'
import { groupExperienceJobs } from './experience.js'
import { projectCategories } from './projectCategories.js'
import { getProjectDetails } from './projectDetails.js'
import { getProjectBySlug, getProjectNeighbors, getProjectsByCategory, getProjectsInMenuOrder, getSelectedProjects, localizeProjects, projects, validateProjectCatalog } from './projects.js'
import { paths } from '../routes/paths.js'
import { formatDocumentTitle } from '../hooks/usePageMetadata.js'
import { translations } from './translations.js'

const sortedKeys = (value) => Object.keys(value).sort()

test('Instagram collection resolves every supplied brand and media item in both languages', () => {
  const assets = getProjectDetails('instagram-posts')
  const brandIds = ['ventti', 'diva-approved', 'urban-burgess', 'laura-constanza']
  assert.deepEqual(assets.brands.map(({ id }) => id), brandIds)
  assert.equal(assets.brands.flatMap(({ posts }) => posts).length, 24)
  assert.equal(assets.brands.flatMap(({ posts }) => posts).filter(({ video }) => video).length, 3)
  assert.equal(assets.brands[0].posts.length, 6)
  assert.deepEqual(assets.brands[0].posts.filter(({ video }) => video).map(({ id }) => id), ['fringe'])
  const lauraPosts = assets.brands.find(({ id }) => id === 'laura-constanza').posts
  assert.deepEqual(lauraPosts.map(({ id }) => id), ['eva', 'isadora', 'monochrome', 'perfect-pair', 'kathy', 'burgundy'])
  assert.ok(lauraPosts.every(({ video }) => !video))
  assert.equal(getProjectBySlug('ventti'), undefined)
  assert.ok(existsSync(new URL(getProjectBySlug('instagram-posts').previewImage)))

  for (const { projects: { items } } of Object.values(translations)) {
    const { detail } = items['instagram-posts']
    assert.deepEqual(sortedKeys(detail.brands), [...brandIds].sort())

    for (const brand of assets.brands) {
      assert.deepEqual(sortedKeys(detail.brands[brand.id].posts), brand.posts.map(({ id }) => id).sort())
      for (const post of brand.posts) {
        const copy = detail.brands[brand.id].posts[post.id]
        assert.ok(copy.alt.trim())
        assert.ok(post.width > 0 && post.height > 0)
        assert.ok(existsSync(new URL(post.image)))
        if (post.video) {
          assert.ok(copy.title.trim())
          assert.ok(existsSync(new URL(post.video)))
        }
      }
    }
  }
})

test('category IDs connect routes, hero figures and every language', () => {
  const categoryIds = projectCategories.map(({ id }) => id)
  const categoryIdSet = new Set(categoryIds)

  assert.equal(categoryIdSet.size, projectCategories.length)
  assert.equal(new Set(projectCategories.map(({ slug }) => slug)).size, projectCategories.length)
  assert.deepEqual(heroCategoryFigures.map(({ categoryId }) => categoryId).sort(), [...categoryIds].sort())

  for (const text of Object.values(translations)) {
    assert.deepEqual(sortedKeys(text.categories), [...categoryIds].sort())
  }
})

test('one catalog supplies all projects and preserves selected order', () => {
  assert.deepEqual(projects.map(({ id }) => id), ['donas-3d', 'ajedrez', 'jardin-web', 'murana', 'donut-shop', 'who-is-paying', 'medusas', 'instagram-posts', 'deep-sea', 'jungle', 'game-icons', 'snapchat-frames', 'reindeer', 'muchokids-nationalities', 'forest', 'muchomix-biomas', 'muchomix-game', 'angels-sighs', 'otras-ilustraciones', 'naval-infographics'])
  assert.deepEqual(
    getSelectedProjects([...projects].reverse()).map(({ id }) => id),
    ['donas-3d', 'jardin-web', 'medusas', 'instagram-posts'],
  )

  const reorderedWorks = [...getSelectedProjects()].reverse()

  for (const text of Object.values(translations)) {
    const localizedWorks = localizeProjects(reorderedWorks, text.projects.items)

    assert.deepEqual(localizedWorks.map(({ id }) => id), reorderedWorks.map(({ id }) => id))

    for (const localizedWork of localizedWorks) {
      assert.equal(localizedWork.title, text.projects.items[localizedWork.id].title)
      assert.equal(localizedWork.description, text.projects.items[localizedWork.id].description)
      assert.equal(localizedWork.type, text.projects.items[localizedWork.id].type)
      assert.equal(localizedWork.previewImage, projects.find(({ id }) => id === localizedWork.id).previewImage)
    }
  }
})

test('project detail URLs are generated from the catalog without category collisions', () => {
  const categorySlugs = new Set(projectCategories.map(({ slug }) => slug))

  for (const project of projects) {
    assert.equal(getProjectBySlug(project.id), project.published === false ? undefined : project)
    assert.equal(paths.projectDetail(project.id), `/proyectos/${project.id}`)
    assert.equal(paths.projectDetail(project.id, 'all'), `/proyectos/${project.id}?categoria=all`)
    assert.equal(categorySlugs.has(project.id), false)
  }

  assert.equal(getProjectBySlug('inexistente'), undefined)
  assert.equal(getProjectBySlug('snapchat-frames'), undefined)
})

test('other illustrations gallery includes all three works and localized image names', () => {
  const project = getProjectBySlug('otras-ilustraciones')
  const assets = getProjectDetails(project.id)

  assert.deepEqual(project.categoryIds, ['illustration'])
  assert.ok(existsSync(new URL(project.previewImage)))
  assert.equal(assets.layout, 'art-gallery')
  assert.deepEqual(assets.works.map(({ id }) => id), ['woman-and-dog', 'portrait', 'popsicle'])

  for (const work of assets.works) {
    assert.ok(work.width > 0 && work.height > 0)
    assert.ok(existsSync(new URL(work.image)))
  }

  for (const { projects: { items } } of Object.values(translations)) {
    const detail = items[project.id].detail
    assert.deepEqual(sortedKeys(detail.images), assets.works.map(({ id }) => id).sort())
    assert.ok(detail.introduction && detail.galleryLabel && detail.openImage.includes('{image}') && detail.closeImage)
    assert.ok(Object.values(detail.images).every((name) => name.trim()))
  }
})

test('complete project details expose localized content, media and catalog navigation', () => {
  const assets = getProjectDetails('medusas')
  const donutAssets = getProjectDetails('donas-3d')
  const donutShopAssets = getProjectDetails('donut-shop')
  const whoIsPayingAssets = getProjectDetails('who-is-paying')
  const deepSeaAssets = getProjectDetails('deep-sea')
  const jungleAssets = getProjectDetails('jungle')
  const gameIconsAssets = getProjectDetails('game-icons')
  const neighbors = getProjectNeighbors('medusas')

  assert.equal(neighbors.previous.id, 'who-is-paying')
  assert.equal(neighbors.next.id, 'instagram-posts')
  assert.equal(assets.referenceImages.length, 2)
  assert.equal(assets.processImages.length, 4)
  assert.equal(assets.detailImages.length, 4)
  assert.equal(assets.palette.length, 6)
  assert.equal(assets.illustrationTreatment, true)
  assert.equal(assets.accentColor, '#004461')
  assert.equal(assets.organicMasks.hero, undefined)
  assert.equal(assets.organicMasks.details.length, assets.detailImages.length)
  assert.equal(assets.processArrows.length, assets.processImages.length - 1)
  assert.deepEqual(assets.processArrows.map(({ mobileRotation, desktopRotation }) => [mobileRotation, desktopRotation]), [[90, 0], [90, 0], [180, 90]])
  assert.equal(donutAssets.referenceImages, undefined)
  assert.deepEqual(donutAssets.palette, ['#F5C6D8', '#E96486', '#F4B35E', '#B6E2C4', '#8E5A3C', '#E8D6C2'])
  assert.equal(donutAssets.processImages.length, 4)
  assert.equal(donutAssets.processWideImages.length, 2)
  assert.equal(donutAssets.detailImages.length, 4)
  assert.equal(donutShopAssets.layout, 'donuts-home')
  assert.equal(donutShopAssets.logoImage.endsWith('/logo-donuts.png'), true)
  assert.equal(donutShopAssets.heroImage.endsWith('/donuts-hero.png'), true)
  assert.equal(donutShopAssets.storyImage.endsWith('/story-donut.png'), true)
  assert.deepEqual(donutShopAssets.recipes.map(({ id }) => id), ['strawberry', 'cookies', 'manjar', 'chocolate', 'passionFruit', 'marshmallow'])
  assert.deepEqual(donutShopAssets.favorites.map(({ id }) => id), ['green', 'chocolate', 'strawberry', 'colorful'])
  assert.equal(whoIsPayingAssets.layout, 'who-is-paying')
  assert.deepEqual(whoIsPayingAssets.palette, ['#D9CDD7', '#8F4282', '#5D495A', '#D9B5AE', '#FFFFFF'])
  assert.equal(whoIsPayingAssets.links, undefined)
  assert.deepEqual(deepSeaAssets.heroDimensions, { width: 1200, height: 891 })
  assert.deepEqual(deepSeaAssets.heroSecondaryDimensions, { width: 1200, height: 1618 })
  assert.ok(deepSeaAssets.heroSecondaryImage)
  assert.ok(deepSeaAssets.decorationImage)
  assert.equal(deepSeaAssets.illustrationTreatment, true)
  assert.equal(deepSeaAssets.accentColor, '#041A3D')
  assert.equal(deepSeaAssets.referenceImages, undefined)
  assert.equal(deepSeaAssets.heroReferenceImages.length, 2)
  assert.equal(deepSeaAssets.palettePlacement, 'hero')
  assert.deepEqual(deepSeaAssets.palette, ['#041A3D', '#0A2836', '#23384D', '#578288', '#94CCD1', '#52E5E8', '#593D58', '#C098C2'])
  assert.equal(deepSeaAssets.processImages.length, 4)
  assert.equal(deepSeaAssets.processImageDimensions.length, deepSeaAssets.processImages.length)
  assert.equal(deepSeaAssets.processImages.at(-1).endsWith('/sketch-deepsea-3.png'), true)
  assert.equal(deepSeaAssets.detailImages.length, 4)
    assert.equal(deepSeaAssets.organicMasks.hero, undefined)
    assert.equal(deepSeaAssets.organicMasks.heroSecondary, undefined)
    assert.equal(deepSeaAssets.organicMasks.details.length, deepSeaAssets.detailImages.length)
  assert.equal(deepSeaAssets.processArrows.length, deepSeaAssets.processImages.length - 1)
  assert.deepEqual(deepSeaAssets.processArrows.map(({ mobileRotation, desktopRotation }) => [mobileRotation, desktopRotation]), [[180, 90], [0, -90], [0, -90]])
  assert.equal(jungleAssets.referenceImages, undefined)
  assert.equal(jungleAssets.heroReferenceImages.length, 2)
  assert.deepEqual(jungleAssets.heroDimensions, { width: 1200, height: 1490 })
  assert.equal(jungleAssets.heroDecorations, undefined)
  assert.equal(jungleAssets.palettePlacement, 'hero')
  assert.equal(jungleAssets.illustrationTreatment, true)
  assert.equal(jungleAssets.accentColor, '#6B8534')
  assert.deepEqual(jungleAssets.palette, ['#332B1D', '#51472D', '#B9AE92', '#A29D2A', '#EAE62B', '#C53F18', '#3F5B2B', '#6B8534'])
  assert.equal(jungleAssets.processImages.length, 4)
  assert.equal(jungleAssets.processImageDimensions.length, jungleAssets.processImages.length)
  assert.equal(jungleAssets.processArrows.length, jungleAssets.processImages.length - 1)
  assert.equal(new Set(jungleAssets.processArrows).size, jungleAssets.processArrows.length)
  assert.deepEqual(jungleAssets.processArrows.map(({ mobileRotation, desktopRotation }) => [mobileRotation, desktopRotation]), [[0, -90], [-45, -135], [0, -90]])
  assert.equal(jungleAssets.detailImages.length, 5)
  assert.equal(jungleAssets.detailImageDimensions.length, jungleAssets.detailImages.length)
  assert.equal(jungleAssets.organicMasks.details.length, jungleAssets.detailImages.length)
  assert.deepEqual(gameIconsAssets.heroDimensions, { width: 1200, height: 1192 })
  assert.deepEqual(gameIconsAssets.heroSecondaryDimensions, { width: 2048, height: 2732 })
  assert.equal(gameIconsAssets.heroSecondaryImage.endsWith('/icons-objects.jpg'), true)
  assert.equal(gameIconsAssets.organicMasks, undefined)
  assert.equal(gameIconsAssets.illustrationTreatment, true)
  assert.equal(gameIconsAssets.accentColor, '#E90051')
  assert.ok(gameIconsAssets.decorationImage)
  assert.equal(gameIconsAssets.palettePlacement, 'process')
  assert.equal(gameIconsAssets.palette.length, 6)
  assert.deepEqual(gameIconsAssets.processImages.map((image) => image.split('/').at(-1)), [
    'game-icons-process-1.jpg',
    'game-icons-process-3.jpg',
    'game-icons-process-2.jpg',
  ])
  assert.equal(gameIconsAssets.processImageDimensions.length, gameIconsAssets.processImages.length)
  assert.equal(gameIconsAssets.processArrows.length, gameIconsAssets.processImages.length - 1)
  assert.deepEqual(gameIconsAssets.detailImages.map((image) => image.split('/').at(-1)), [
    'icons-detail-2.png',
    'coins-02.svg',
    'coins-03.svg',
    'coins-04.svg',
    'coins-05.svg',
    'coins-06.svg',
    'coins-07.svg',
    'estrella-candado.png',
    'icons-detail-4.png',
  ])
  assert.equal(gameIconsAssets.detailImageDimensions.length, gameIconsAssets.detailImages.length)
  assert.equal(gameIconsAssets.detailImages.at(-1).endsWith('/icons-detail-4.png'), true)
  assert.deepEqual(gameIconsAssets.detailImageDimensions.at(-1), { width: 1136, height: 1816 })

  for (const text of Object.values(translations)) {
    const detail = text.projects.items.medusas.detail

    assert.equal(detail.number, '01')
    assert.equal(detail.facts.length, 3)
    assert.equal(detail.imageAlt.references.length, assets.referenceImages.length)
    assert.equal(detail.imageAlt.process.length, assets.processImages.length)
    assert.equal(detail.imageAlt.details.length, assets.detailImages.length)
    assert.ok(detail.introduction)
    assert.equal(detail.paletteDescription, undefined)

    const donutDetail = text.projects.items['donas-3d'].detail
    assert.equal(donutDetail.number, '01')
    assert.equal(donutDetail.facts.find(({ label }) => label === (text === translations.es ? 'Año' : 'Year')).value, '2024')
    assert.equal(donutDetail.facts.at(-1).value, 'Blender')
    assert.ok(donutDetail.paletteTitle)
    assert.equal(donutDetail.paletteDescription, undefined)
    assert.equal(donutDetail.imageAlt.process.length, donutAssets.processImages.length)
    assert.equal(donutDetail.imageAlt.processWide.length, donutAssets.processWideImages.length)
    assert.equal(donutDetail.imageAlt.details.length, donutAssets.detailImages.length)

    const donutShopDetail = text.projects.items['donut-shop'].detail
    assert.ok(donutShopDetail.landing.welcome)
    assert.ok(donutShopDetail.landing.storyDescription)
    assert.ok(donutShopDetail.landing.closingDescription)
    assert.deepEqual(sortedKeys(donutShopDetail.landing.nav), ['contact', 'favorites', 'home', 'recipes', 'story'])
    assert.deepEqual(sortedKeys(donutShopDetail.landing.recipes), donutShopAssets.recipes.map(({ id }) => id).sort())
    assert.deepEqual(sortedKeys(donutShopDetail.landing.favorites), donutShopAssets.favorites.map(({ id }) => id).sort())

    const whoIsPayingDetail = text.projects.items['who-is-paying'].detail
    assert.equal(text.projects.items['who-is-paying'].title, 'Who is paying?')
    assert.equal(whoIsPayingDetail.number, '01')
    assert.equal(whoIsPayingDetail.facts.find(({ label }) => label === (text === translations.es ? 'Año' : 'Year')).value, '2024')
    assert.equal(whoIsPayingDetail.links, undefined)
    assert.match(whoIsPayingDetail.interactive.winnerMessage, /\{name\}/)
    assert.match(whoIsPayingDetail.interactive.participantCountOne, /\{count\}/)
    assert.match(whoIsPayingDetail.interactive.participantCountOther, /\{count\}/)
    for (const field of ['title', 'nameLabel', 'addButton', 'drawButton', 'editButton', 'removeButton', 'saveButton', 'cancelButton']) {
      assert.ok(whoIsPayingDetail.interactive[field])
    }

    const deepSeaDetail = text.projects.items['deep-sea'].detail
    assert.equal(deepSeaDetail.number, '01')
    assert.equal(deepSeaDetail.facts.find(({ label }) => label === (text === translations.es ? 'Año' : 'Year')).value, '2017')
    assert.equal(deepSeaDetail.facts.at(-1).value, 'Photoshop, Illustrator, Wacom Tablet')
    assert.ok(deepSeaDetail.imageAlt.heroSecondary)
    assert.equal(deepSeaDetail.imageAlt.heroReferences.length, deepSeaAssets.heroReferenceImages.length)
    assert.equal(deepSeaDetail.imageAlt.process.length, deepSeaAssets.processImages.length)
    assert.equal(deepSeaDetail.imageAlt.details.length, deepSeaAssets.detailImages.length)

    const jungleDetail = text.projects.items.jungle.detail
    assert.equal(text.projects.items.jungle.title, text === translations.es ? 'Pantano' : 'Swamp')
    assert.equal(jungleDetail.number, '01')
    assert.equal(jungleDetail.facts.find(({ label }) => label === (text === translations.es ? 'Año' : 'Year')).value, '2017')
    assert.equal(jungleDetail.facts.at(-1).value, 'Photoshop, Illustrator, Wacom Tablet')
    assert.equal(jungleDetail.imageAlt.heroReferences.length, jungleAssets.heroReferenceImages.length)
    assert.equal(jungleDetail.imageAlt.process.length, jungleAssets.processImages.length)
    assert.equal(jungleDetail.imageAlt.details.length, jungleAssets.detailImages.length)

    const gameIconsDetail = text.projects.items['game-icons'].detail
    assert.equal(gameIconsDetail.number, '01')
    assert.equal(gameIconsDetail.facts.find(({ label }) => label === (text === translations.es ? 'Año' : 'Year')).value, '2017')
    assert.equal(gameIconsDetail.facts.at(-1).value, 'Photoshop, Illustrator')
    assert.equal(gameIconsDetail.imageAlt.process.length, gameIconsAssets.processImages.length)
    assert.ok(gameIconsDetail.paletteTitle)
    assert.equal(gameIconsDetail.paletteDescription, undefined)
    assert.ok(gameIconsDetail.imageAlt.heroSecondary)
    assert.equal(gameIconsDetail.imageAlt.details.length, gameIconsAssets.detailImages.length)
  }

  assert.deepEqual(getProjectNeighbors('missing'), { previous: undefined, next: undefined })
})

test('project navigation follows its category or the menu category order', () => {
  const illustrationProjects = getProjectsByCategory('illustration')
  const illustrationNeighbors = getProjectNeighbors('deep-sea', illustrationProjects)
  const allProjects = getProjectsInMenuOrder(projects, projectCategories)

  assert.equal(illustrationNeighbors.previous.id, 'medusas')
  assert.equal(illustrationNeighbors.next.id, 'jungle')
  assert.deepEqual(allProjects.map(({ id }) => id), [
    'medusas', 'deep-sea', 'jungle', 'game-icons', 'reindeer', 'muchokids-nationalities', 'forest', 'muchomix-biomas', 'muchomix-game', 'angels-sighs', 'otras-ilustraciones',
    'jardin-web', 'murana', 'donut-shop', 'who-is-paying', 'donas-3d', 'ajedrez', 'instagram-posts', 'naval-infographics',
  ])
  assert.equal(getProjectNeighbors('muchomix-game', allProjects).next.id, 'angels-sighs')
  assert.equal(getProjectNeighbors('angels-sighs', allProjects).next.id, 'otras-ilustraciones')
  assert.equal(getProjectNeighbors('otras-ilustraciones', allProjects).next.id, 'jardin-web')
  assert.equal(getProjectNeighbors('jardin-web', allProjects).next.id, 'murana')
  assert.equal(getProjectNeighbors('murana', allProjects).next.id, 'donut-shop')
  assert.equal(getProjectNeighbors('donut-shop', allProjects).next.id, 'who-is-paying')
  assert.equal(getProjectNeighbors('who-is-paying', allProjects).next.id, 'donas-3d')
})

test('Murana preserves a localized, self-contained landing replica', () => {
  const assets = getProjectDetails('murana')
  const project = getProjectBySlug('murana')

  assert.deepEqual(project.categoryIds, ['uxui'])
  assert.equal(project.previewImage.endsWith('/murana-thumbnail.jpg'), true)
  assert.equal(assets.layout, 'murana')
  assert.deepEqual(assets.heroDimensions, { width: 2077, height: 734 })
  assert.equal(assets.categories.length, 6)
  assert.equal(assets.carePillars.length, 3)
  assert.equal(assets.lookbook.length, 8)
  assert.equal(assets.products.length, 4)

  for (const text of Object.values(translations)) {
    const detail = text.projects.items.murana.detail

    assert.equal('archiveEyebrow' in detail, false)
    assert.equal('archiveTitle' in detail, false)
    assert.equal('archiveDescription' in detail, false)
    assert.equal('replicaTitle' in detail, false)
    assert.equal('replicaDescription' in detail, false)
    assert.equal('closingTitle' in detail, false)
    assert.equal('closingDescription' in detail, false)
    assert.equal(detail.categoriesTitle.length > 0, true)
    assert.deepEqual(sortedKeys(detail.categories), sortedKeys(Object.fromEntries(assets.categories.map(({ id }) => [id, true]))))
    assert.deepEqual(sortedKeys(detail.carePillars), sortedKeys(Object.fromEntries(assets.carePillars.map(({ id }) => [id, true]))))
    assert.deepEqual(sortedKeys(detail.lookbook), sortedKeys(Object.fromEntries(assets.lookbook.map(({ id }) => [id, true]))))
    assert.deepEqual(sortedKeys(detail.products), sortedKeys(Object.fromEntries(assets.products.map(({ id }) => [id, true]))))
    assert.equal(detail.portfolioNote.length > 0, true)
  }
})

test('Snapchat Frames has a localized gallery of complete vertical frames', () => {
  const assets = getProjectDetails('snapchat-frames')
  const expectedIds = ['china', 'egypt', 'india', 'mexico', 'france', 'italy', 'england', 'ireland', 'spain', 'cuba', 'netherlands', 'russia', 'united-states', 'germany', 'sweden', 'south-korea', 'arab', 'muchokids']

  assert.equal(assets.layout, 'gallery')
  assert.equal(assets.accentColor, '#E90051')
  assert.equal(assets.secondaryAccentColor, '#008F87')
  assert.equal(assets.heroImage, undefined)
  assert.equal(assets.processImages, undefined)
  assert.equal(assets.isolatedAssets.length, 13)
  assert.equal(assets.isolatedAssets.length, new Set(assets.isolatedAssets.map(({ image }) => image)).size)
  assert.equal(assets.isolatedAssets.every(({ image, width, height }) => image.endsWith('.svg') && width > 0 && height > 0), true)
  assert.deepEqual(assets.frames.map(({ id }) => id), expectedIds)
  assert.equal(assets.frames.length, new Set(assets.frames.map(({ image }) => image)).size)
  assert.equal(assets.frames.find(({ id }) => id === 'england').image.endsWith('/england-verticalframe.jpg'), true)
  assert.equal(assets.frames.every(({ width, height }) => width < height), true)
  assert.equal(assets.frames.some(({ image }) => image.includes('horizontal')), false)

  for (const text of Object.values(translations)) {
    const detail = text.projects.items['snapchat-frames'].detail

    assert.equal(detail.number, '01')
    assert.ok(detail.introduction)
    assert.ok(detail.isolatedAssetsTitle)
    assert.ok(detail.isolatedAssetsDescription)
    assert.ok(detail.isolatedAssetsAlt)
    assert.equal(detail.titleParts.join(' '), text.projects.items['snapchat-frames'].title)
    assert.deepEqual(detail.facts, text === translations.es
      ? [
          { label: 'Año', value: '2017' },
          { label: 'Técnica', value: 'Ilustración digital' },
          { label: 'Herramientas', value: 'Photoshop, Illustrator, Wacom Bamboo' },
        ]
      : [
          { label: 'Year', value: '2017' },
          { label: 'Technique', value: 'Digital illustration' },
          { label: 'Tools', value: 'Photoshop, Illustrator, Wacom Bamboo' },
        ])
    assert.equal(detail.galleryTitle, undefined)
    assert.equal(detail.galleryDescription, undefined)
    assert.equal(detail.detailsTitle, undefined)
    assert.deepEqual(sortedKeys(detail.frames), [...expectedIds].sort())

    for (const frame of assets.frames) {
      assert.ok(frame.image.endsWith('.jpg'))
      assert.ok(detail.frames[frame.id].name)
      assert.ok(detail.frames[frame.id].alt)
      assert.equal(detail.frames[frame.id].detailAlt, undefined)
    }
  }
})

test('Superdeer shows the available poses, process and technical details in both languages', () => {
  const assets = getProjectDetails('reindeer')

  assert.ok(assets.heroImage.endsWith('/complete-illustration.jpg'))
  assert.equal(assets.processImages.length, 3)
  assert.equal(assets.processArrows.length, 2)
  assert.equal(assets.detailImages.length, 1)
  assert.ok(assets.detailImages[0].endsWith('/complete-illustration-2.png'))
  assert.deepEqual(assets.detailImageDimensions, [{ width: 1536, height: 1024 }])
  assert.deepEqual(assets.closeupImages.map((image) => image.split('/').at(-1)), [
    'reindeer-detail1.jpg',
    'reindeer-detail2.jpg',
    'reindeer-detail3.jpg',
    'reindeer-detail4.jpg',
  ])
  assert.equal(assets.palette.length, 6)
  assert.equal(new Set([assets.heroImage, ...assets.processImages, ...assets.detailImages, ...assets.closeupImages]).size, 9)

  for (const [language, text] of Object.entries(translations)) {
    const content = text.projects.items.reindeer
    const detail = content.detail

    assert.equal(content.title, language === 'es' ? 'Super reno' : 'Superdeer')
    assert.deepEqual(detail.facts.map(({ value }) => value), language === 'es'
      ? ['2018', 'Ilustración digital', 'Photoshop, Illustrator y tableta Wacom']
      : ['2018', 'Digital illustration', 'Photoshop, Illustrator and Wacom tablet'])
    assert.ok(detail.paletteTitle)
    assert.equal(detail.paletteDescription, undefined)
    assert.ok(detail.imageAlt.hero)
    assert.equal(detail.imageAlt.process.length, assets.processImages.length)
    assert.equal(detail.imageAlt.details.length, assets.detailImages.length)
    assert.equal(detail.closeupsTitle, language === 'es' ? 'Detalles' : 'Details')
    assert.ok(detail.closeupsDescription)
    assert.equal(detail.imageAlt.closeups.length, assets.closeupImages.length)
  }
})

test('Muchokids Nationalities shows Brazil, an editorial gallery introduction and fifteen localized gallery characters without process sections', () => {
  const assets = getProjectDetails('muchokids-nationalities')
  const expectedIds = ['spain', 'united-states', 'netherlands', 'norway', 'mexico', 'kenya', 'cuba', 'australia', 'japan', 'france', 'india', 'united-arab-emirates', 'netherlands-cap', 'united-kingdom', 'canada']

  assert.equal(assets.layout, 'nationalities')
  assert.ok(assets.heroImage.endsWith('/nacionalidadesmapa-12.svg'))
  assert.ok(assets.backgroundImage.endsWith('/fondo-brasil.png'))
  assert.deepEqual(assets.backgroundDimensions, { width: 1200, height: 536 })
  assert.ok(assets.flagImage.endsWith('/brazil-10.svg'))
  assert.deepEqual(assets.characters.map(({ id }) => id), expectedIds)
  assert.equal(assets.characters.every(({ image }) => image.endsWith('.svg')), true)
  assert.equal(assets.processImages, undefined)
  assert.equal(assets.detailImages, undefined)

  for (const text of Object.values(translations)) {
    const detail = text.projects.items['muchokids-nationalities'].detail

    assert.ok(detail.introduction)
    assert.deepEqual(detail.facts, text === translations.es
      ? [
          { label: 'Año', value: '2017' },
          { label: 'Técnica', value: 'Ilustración digital' },
          { label: 'Herramientas', value: 'Illustrator, Photoshop, Wacom Tablet' },
        ]
      : [
          { label: 'Year', value: '2017' },
          { label: 'Technique', value: 'Digital illustration' },
          { label: 'Tools', value: 'Illustrator, Photoshop, Wacom Tablet' },
        ])
    assert.ok(detail.galleryTitle)
    assert.equal(detail.galleryTitle, text === translations.es ? 'Personajes' : 'Characters')
    assert.ok(detail.heroAlt)
    assert.deepEqual(sortedKeys(detail.characters), [...expectedIds].sort())
    for (const character of assets.characters) {
      assert.ok(detail.characters[character.id].name)
      assert.ok(detail.characters[character.id].alt)
    }
  }
})

test('Forest exposes its localized final illustration, hero references, palette and process', () => {
  const assets = getProjectDetails('forest')

  assert.equal(assets.heroImage.endsWith('/forest-finalwork.jpg'), true)
  assert.deepEqual(assets.heroDimensions, { width: 1920, height: 2561 })
  assert.deepEqual(assets.processImages.map((image) => image.split('/').at(-1)), [
    'forest-process-1.png',
    'forest-process-2.jpg',
    'forest-process-3.jpg',
  ])
  assert.equal(assets.processArrows.length, assets.processImages.length - 1)
  assert.equal(assets.palette.length, 8)
  assert.equal(assets.palettePlacement, 'hero')
  assert.deepEqual(assets.heroReferenceImages.map((image) => image.split('/').at(-1)), [
    'forest-reference2-02.webp',
    'forest-reference2-03.webp',
  ])
  assert.ok(assets.heroReferenceImages.every((image) => existsSync(new URL(image))))
  assert.deepEqual(assets.heroReferenceImageDimensions, Array.from({ length: 2 }, () => ({ width: 416, height: 481 })))
  assert.equal(assets.referenceImages, undefined)
  assert.equal(assets.detailImages, undefined)

  for (const text of Object.values(translations)) {
    const detail = text.projects.items.forest.detail

    assert.ok(detail.introduction)
    assert.equal(detail.facts.find(({ label }) => label === (text === translations.es ? 'Año' : 'Year')).value, '2017')
    assert.equal(detail.facts.at(-1).value, 'Illustrator, Photoshop, Wacom Tablet')
    assert.ok(detail.paletteTitle)
    assert.ok(detail.referencesTitle)
    assert.equal(detail.imageAlt.heroReferences.length, assets.heroReferenceImages.length)
    assert.ok(detail.imageAlt.heroReferences.every((alt) => alt.trim()))
    assert.equal(detail.imageAlt.process.length, assets.processImages.length)
  }
})

test('Muchomix Biomes exposes six localized environment backgrounds', () => {
  const project = getProjectBySlug('muchomix-biomas')
  const assets = getProjectDetails(project.id)
  const expectedBiomeIds = ['ice-zone', 'snow-mountains', 'flower-field', 'beach', 'cactus-desert', 'desert-dunes']

  assert.deepEqual(project.categoryIds, ['illustration'])
  assert.equal(project.selectedOrder, undefined)
  assert.equal(project.previewImage.endsWith('/biomas-thumbnail.jpg'), true)
  assert.equal(assets.layout, 'biomes')
  assert.deepEqual(assets.biomes.map(({ id }) => id), expectedBiomeIds)
  assert.equal(new Set(assets.biomes.map(({ image }) => image)).size, assets.biomes.length)
  assert.equal(assets.biomes.every(({ image, width, height }) => image.endsWith('.jpg') && width === 2048 && height === 2732), true)

  for (const [language, text] of Object.entries(translations)) {
    const content = text.projects.items[project.id]
    const detail = content.detail

    assert.ok(content.title)
    assert.ok(content.description)
    assert.ok(content.previewAlt)
    assert.ok(detail.introduction)
    assert.deepEqual(detail.facts.map(({ value }) => value), language === 'es'
      ? ['2016–2017', 'Ilustración digital de escenarios', 'Photoshop, Wacom Tablet']
      : ['2016–2017', 'Digital environment illustration', 'Photoshop, Wacom Tablet'])
    assert.equal(detail.galleryTitle, undefined)
    assert.equal(detail.galleryDescription, undefined)
    assert.deepEqual(sortedKeys(detail.biomes), [...expectedBiomeIds].sort())
    for (const biome of assets.biomes) {
      assert.ok(detail.biomes[biome.id].name)
      assert.ok(detail.biomes[biome.id].alt)
    }
  }
})

test('Muchomix Game exposes its remaining screens in one localized section', () => {
  const assets = getProjectDetails('muchomix-game')
  const expectedSectionIds = ['screens']
  const expectedScreenIds = ['how-to-play', 'levels', 'power-stones', 'good-job', 'friends', 'your-friends']
  const screens = assets.sections.flatMap(({ screens: sectionScreens }) => sectionScreens)

  assert.equal(assets.layout, 'game')
  assert.equal(assets.accentColor, '#E90051')
  assert.ok(assets.heroImage.endsWith('/gameplay.jpg'))
  assert.deepEqual(assets.heroDimensions, { width: 1920, height: 2561 })
  assert.deepEqual(assets.sections.map(({ id }) => id), expectedSectionIds)
  assert.deepEqual(screens.map(({ id }) => id), expectedScreenIds)
  assert.ok(assets.heroForestImage.endsWith('/forest%20game%20area.webp') || assets.heroForestImage.endsWith('/forest game area.webp'))
  assert.deepEqual(assets.heroForestDimensions, { width: 2048, height: 2732 })
  assert.deepEqual(assets.palette, ['#008F87', '#2BBFAF', '#52E5E8', '#590023', '#E90051', '#FF5B99'])
  assert.equal(new Set([assets.heroImage, assets.heroForestImage, ...screens.map(({ image }) => image)]).size, 8)
  assert.equal(screens.every(({ image, width, height }) => /\.(jpg|webp)$/.test(image) && width > 0 && height > 0), true)

  for (const [language, text] of Object.entries(translations)) {
    const content = text.projects.items['muchomix-game']
    const detail = content.detail

    assert.ok(detail.introduction)
    assert.deepEqual(detail.facts.map(({ value }) => value), language === 'es'
      ? ['2017', 'Ilustración y diseño de interfaz', 'Illustrator, Photoshop, Wacom Tablet']
      : ['2017', 'Illustration and interface design', 'Illustrator, Photoshop, Wacom Tablet'])
    assert.ok(detail.heroAlt)
    assert.ok(detail.heroForestAlt)
    assert.ok(detail.paletteTitle)
    assert.deepEqual(sortedKeys(detail.sections), [...expectedSectionIds].sort())

    for (const section of assets.sections) {
      const sectionContent = detail.sections[section.id]

      assert.ok(sectionContent.title)
      assert.ok(sectionContent.description)
      assert.deepEqual(sortedKeys(sectionContent.screens), section.screens.map(({ id }) => id).sort())
      for (const screen of section.screens) {
        assert.ok(sectionContent.screens[screen.id].label)
        assert.ok(sectionContent.screens[screen.id].alt)
      }
    }
  }
})

test("Angel's Sighs exposes its applications, lid collection and process videos in both languages", () => {
  const project = getProjectBySlug('angels-sighs')
  const assets = getProjectDetails(project.id)
  const expectedApplicationIds = ['sacred-fire', 'enchanted-blossom']
  const expectedIllustrationIds = ['mountain-pine', 'aurora-dawn', 'cherry-blossom', 'christmas-elements', 'enchanted-blossom', 'lavender', 'mahogany', 'sacred-fire', 'santa-and-gifts', 'ten-dogs']
  const expectedVideoIds = ['lavender', 'sacred-fire']

  assert.deepEqual(project.categoryIds, ['illustration'])
  assert.equal(project.selectedOrder, undefined)
  assert.equal(assets.layout, 'candles')
  assert.ok(assets.heroImage.endsWith('/velas.png'))
  assert.deepEqual(assets.heroDimensions, { width: 1404, height: 1120 })
  assert.deepEqual(assets.applications.map(({ id }) => id), expectedApplicationIds)
  assert.deepEqual(assets.illustrations.map(({ id }) => id), expectedIllustrationIds)
  assert.deepEqual(assets.processVideos.map(({ id }) => id), expectedVideoIds)
  assert.equal(assets.processVideos.every(({ src }) => src.endsWith('-process-web.m4v')), true)

  for (const [language, text] of Object.entries(translations)) {
    const content = text.projects.items[project.id]
    const detail = content.detail

    assert.ok(content.title)
    assert.ok(content.description)
    assert.ok(content.previewAlt)
    assert.ok(detail.introduction)
    assert.deepEqual(detail.facts.map(({ value }) => value), language === 'es'
      ? ['2025', 'Ilustración vectorial', 'Adobe Illustrator, Wacom Tablet']
      : ['2025', 'Vector illustration', 'Adobe Illustrator, Wacom Tablet'])
    assert.ok(detail.heroAlt)
    assert.deepEqual(sortedKeys(detail.applications.items), [...expectedApplicationIds].sort())
    assert.deepEqual(sortedKeys(detail.collection.items), [...expectedIllustrationIds].sort())
    assert.deepEqual(sortedKeys(detail.process.videos), [...expectedVideoIds].sort())
  }

  assert.equal(getProjectNeighbors('deep-sea').next.id, 'jungle')
  assert.equal(getProjectNeighbors('jungle').next.id, 'game-icons')
  assert.equal(getProjectNeighbors('game-icons').next.id, 'reindeer')
  assert.equal(getProjectNeighbors('reindeer').previous.id, 'game-icons')
  assert.deepEqual(getProjectNeighbors('snapchat-frames'), { previous: undefined, next: undefined })
  assert.equal(getProjectNeighbors('reindeer').next.id, 'muchokids-nationalities')
  assert.equal(getProjectNeighbors('muchokids-nationalities').next.id, 'forest')
  assert.equal(getProjectNeighbors('forest').next.id, 'muchomix-biomas')
  assert.equal(getProjectNeighbors('muchomix-biomas').next.id, 'muchomix-game')
  assert.equal(getProjectNeighbors('muchomix-game').next.id, 'angels-sighs')
  assert.equal(getProjectNeighbors('angels-sighs').next.id, 'otras-ilustraciones')
  assert.equal(getProjectNeighbors('otras-ilustraciones').previous.id, 'angels-sighs')
})

test('naval infographics expose four illustrated series with ordered pages in both languages', () => {
  const project = getProjectBySlug('naval-infographics')
  const detail = getProjectDetails(project.id)
  const expectedSeries = [
    ['submarinos', 14, 9],
    ['portaaviones', 12, 9],
    ['cruceros', 10, 7],
    ['primeras-embarcaciones', 14, 11],
  ]

  assert.deepEqual(project.categoryIds, ['animations'])
  assert.equal(project.selectedOrder, undefined)
  assert.equal(detail.layout, 'naval-infographics')
  assert.deepEqual(detail.series.map(({ id, pages, coverPage }) => [id, pages.length, coverPage]), expectedSeries)

  for (const series of detail.series) {
    const expectedPageIds = Array.from({ length: series.pages.length }, (_, index) => `page-${index + 1}`)
    assert.deepEqual(series.pages.map(({ id }) => id), expectedPageIds)
    assert.ok(series.pages.every(({ image, width, height }) => image.endsWith('.webp') && width === 2376 && height === 1836))
    assert.ok(series.pages[series.coverPage - 1].image)
  }

  for (const [language, text] of Object.entries(translations)) {
    const content = text.projects.items[project.id]

    assert.ok(content.title)
    assert.ok(content.description)
    assert.ok(content.previewAlt)
    assert.ok(content.detail.introduction)
    assert.deepEqual(content.detail.facts, language === 'es'
      ? [
          { label: 'Año', value: '2016' },
          { label: 'Técnica', value: 'Infografía' },
          { label: 'Herramientas', value: 'Illustrator' },
        ]
      : [
          { label: 'Year', value: '2016' },
          { label: 'Technique', value: 'Infographic' },
          { label: 'Tools', value: 'Illustrator' },
        ])
    assert.equal(content.detail.galleryTitle, undefined)
    assert.equal(content.detail.openPageText, undefined)
    for (const series of detail.series) {
      const seriesText = content.detail.series[series.id]
      const pageText = seriesText.pages ?? content.detail.pages
      assert.ok(seriesText.title)
      assert.deepEqual(sortedKeys(pageText), series.pages.map(({ id }) => id).sort())
      assert.ok(Object.values(pageText).every(({ alt }) => alt))
    }
  }
})

test('every language defines the complete catalog and its metadata', () => {
  const projectIds = projects.map(({ id }) => id).sort()
  assert.deepEqual(sortedKeys(translations), ['en', 'es'])

  for (const text of Object.values(translations)) {
    assert.deepEqual(sortedKeys(text.projects.items), projectIds)
  }

  assert.doesNotThrow(() => validateProjectCatalog(projects, projectCategories, translations))
  assert.equal(projects.find(({ id }) => id === 'donut-shop').previewZoom, 1.3)
})

test('a project can be listed in multiple categories without duplicate records', () => {
  const multiCategoryProject = { ...projects[0], categoryIds: ['three-d', 'illustration'] }
  const animationProject = { id: 'new-animation', categoryIds: ['animations'], previewImage: projects[0].previewImage }
  const catalog = [multiCategoryProject, ...projects.slice(1), animationProject]

  assert.deepEqual(getProjectsByCategory('three-d', catalog), [multiCategoryProject, ...projects.slice(1, 2)])
  assert.deepEqual(getProjectsByCategory('illustration', catalog).map(({ id }) => id), ['donas-3d', 'medusas', 'deep-sea', 'jungle', 'game-icons', 'reindeer', 'muchokids-nationalities', 'forest', 'muchomix-biomas', 'muchomix-game', 'angels-sighs', 'otras-ilustraciones'])
  assert.deepEqual(getProjectsByCategory('animations', catalog).map(({ id }) => id), ['naval-infographics', 'new-animation'])
  assert.deepEqual(getSelectedProjects(catalog).map(({ id }) => id), ['donas-3d', 'jardin-web', 'medusas', 'instagram-posts'])
  assert.equal(catalog.filter(({ id }) => id === multiCategoryProject.id).length, 1)
  assert.doesNotThrow(() => validateProjectCatalog(catalog.slice(0, -1), projectCategories, translations))
})

test('project category listings derive from the catalog and preserve expected project IDs', () => {
  assert.deepEqual(projects.map(({ id }) => id), ['donas-3d', 'ajedrez', 'jardin-web', 'murana', 'donut-shop', 'who-is-paying', 'medusas', 'instagram-posts', 'deep-sea', 'jungle', 'game-icons', 'snapchat-frames', 'reindeer', 'muchokids-nationalities', 'forest', 'muchomix-biomas', 'muchomix-game', 'angels-sighs', 'otras-ilustraciones', 'naval-infographics'])
  assert.deepEqual(getProjectsByCategory('three-d').map(({ id }) => id), ['donas-3d', 'ajedrez'])
  assert.deepEqual(getProjectsByCategory('uxui').map(({ id }) => id), ['jardin-web', 'murana', 'donut-shop', 'who-is-paying'])
  assert.deepEqual(getProjectsByCategory('illustration').map(({ id }) => id), ['medusas', 'deep-sea', 'jungle', 'game-icons', 'reindeer', 'muchokids-nationalities', 'forest', 'muchomix-biomas', 'muchomix-game', 'angels-sighs', 'otras-ilustraciones'])
  assert.equal(getProjectsByCategory('illustration').at(-1).id, 'otras-ilustraciones')
  assert.deepEqual(getProjectsByCategory('graphic-design').map(({ id }) => id), ['instagram-posts'])
  assert.deepEqual(getProjectsByCategory('animations').map(({ id }) => id), ['naval-infographics'])
})

test('every language exposes two complete experience preview jobs', () => {
  for (const text of Object.values(translations)) {
    assert.equal(text.experience.previewJobs.length, 2)

    for (const job of text.experience.previewJobs) {
      assert.ok(job.meta)
      assert.ok(job.company)
      assert.ok(job.role)
      assert.ok(job.highlights.length)
    }
  }
})

test('every language exposes the complete experience landing content', () => {
  for (const text of Object.values(translations)) {
    assert.equal(text.experience.jobs.length, 6)
    const companies = groupExperienceJobs(text.experience.jobs)
    assert.equal(companies.length, 5)
    assert.deepEqual(companies.map(({ roles }) => roles.length), [1, 1, 2, 1, 1])
    assert.equal(companies[2].company, 'Hipermercados Tottus S.A')
    assert.deepEqual(companies[2].roles.map(({ role }) => role), text.experience.jobs.slice(2, 4).map(({ role }) => role))
    assert.ok(text.experience.downloadCv)
    assert.equal(text.experience.skills.length, 6)
    assert.equal(text.experience.certificates.length, 5)
    assert.ok(text.experience.education.degree)
    assert.ok(text.experience.education.school)
    assert.ok(text.experience.certificatesLabel)
    assert.ok(text.experience.certificateOpensInNewTab)

    for (const certificate of text.experience.certificates) {
      assert.ok(certificate.id)
      assert.ok(certificate.title)
      assert.ok(certificate.provider)
    }

    for (const job of text.experience.jobs) {
      assert.ok(job.meta)
      assert.ok(job.company)
      assert.ok(job.role)
      assert.ok(job.highlights.length)
    }

    assert.match(text.experience.skills.at(-1).title, /Idiomas|Languages/)
  }
})

test('every language exposes localized navigation metadata', () => {
  for (const text of Object.values(translations)) {
    assert.ok(text.skipToContent)
    assert.ok(text.documentTitle)
    assert.equal(formatDocumentTitle(text.documentTitle), `${text.documentTitle} | Vanessa Dugarte`)
  }
})

test('invalid catalog references fail with a useful project ID', () => {
  assert.throws(
    () => localizeProjects(projects, {}),
    /Missing project translation: donas-3d/,
  )
  assert.throws(
    () => validateProjectCatalog([...projects, projects[0]], projectCategories, translations),
    /Duplicate or reserved project ID\/slug: donas-3d/,
  )
  assert.throws(
    () => validateProjectCatalog([{ ...projects[0], categoryIds: ['missing'] }, ...projects.slice(1)], projectCategories, translations),
    /Unknown category missing for project donas-3d/,
  )
  assert.throws(
    () => validateProjectCatalog(projects, projectCategories, { es: { projects: { items: {} } } }),
    /Missing es project translation: donas-3d/,
  )
})
