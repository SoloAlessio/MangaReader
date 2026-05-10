// src/services/suwayomi/queries.ts — GraphQL operations per Suwayomi

// Browse delle 3 modalità POPULAR / LATEST / SEARCH per un source.
// NB: in questa build di Suwayomi `fetchSourceManga` è una mutation.
export const FETCH_SOURCE_MANGA = /* GraphQL */ `
  mutation FetchSourceManga(
    $source: LongString!
    $type: FetchSourceMangaType!
    $page: Int!
    $query: String
  ) {
    fetchSourceManga(
      input: { source: $source, type: $type, page: $page, query: $query }
    ) {
      mangas {
        id
        sourceId
        title
        thumbnailUrl
        realUrl
        description
        genre
        author
        artist
        status
        initialized
      }
      hasNextPage
    }
  }
`;

// Single manga (può ritornare shape parziale se non ancora "fetchato" da source).
export const GET_MANGA = /* GraphQL */ `
  query GetManga($id: Int!) {
    manga(id: $id) {
      id
      sourceId
      title
      thumbnailUrl
      realUrl
      description
      genre
      author
      artist
      status
      inLibrary
      initialized
    }
  }
`;

// Forza un fetch dal source (popola DB Suwayomi). Da chiamare quando GET_MANGA
// ritorna `initialized: false` o campi vuoti.
export const FETCH_MANGA = /* GraphQL */ `
  mutation FetchManga($id: Int!) {
    fetchManga(input: { id: $id }) {
      manga {
        id
        sourceId
        title
        thumbnailUrl
        realUrl
        description
        genre
        author
        artist
        status
      }
    }
  }
`;

// Lista capitoli (cached, può essere vuota se mai popolata).
export const GET_CHAPTERS = /* GraphQL */ `
  query GetChapters($mangaId: Int!) {
    chapters(
      condition: { mangaId: $mangaId }
      orderBy: SOURCE_ORDER
      orderByType: ASC
    ) {
      nodes {
        id
        mangaId
        name
        chapterNumber
        sourceOrder
        uploadDate
        pageCount
        isRead
      }
    }
  }
`;

// Forza fetch dei capitoli dal source.
export const FETCH_CHAPTERS = /* GraphQL */ `
  mutation FetchChapters($mangaId: Int!) {
    fetchChapters(input: { mangaId: $mangaId }) {
      chapters {
        id
        mangaId
        name
        chapterNumber
        sourceOrder
        uploadDate
        pageCount
        isRead
      }
    }
  }
`;

// Restituisce la lista URL delle pagine per un capitolo (forza scrape se non
// ancora cacheato).
export const FETCH_CHAPTER_PAGES = /* GraphQL */ `
  mutation FetchChapterPages($chapterId: Int!) {
    fetchChapterPages(input: { chapterId: $chapterId }) {
      pages
    }
  }
`;
