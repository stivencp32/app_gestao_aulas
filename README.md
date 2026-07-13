# Aulas da Luciana

PWA mobile-first para organizar aulas de canto, pensado para uso pelo celular durante a aula.

## Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Supabase

## Rodando localmente no Windows

Se `node` e `npm` nao estiverem no PATH da sessao:

```powershell
$env:Path = "C:\Users\stiven.porto\node;" + $env:Path
& "C:\Users\stiven.porto\node\npm.cmd" run dev -- --hostname 127.0.0.1 --port 3000
```

Depois acesse:

```txt
http://127.0.0.1:3000/
```

## Comandos

```powershell
& "C:\Users\stiven.porto\node\npm.cmd" install
& "C:\Users\stiven.porto\node\npm.cmd" run dev
& "C:\Users\stiven.porto\node\npm.cmd" run lint
& "C:\Users\stiven.porto\node\npm.cmd" run build
```

## Supabase

O schema inicial esta em:

```txt
supabase/schema.sql
```

Crie tambem um bucket no Supabase Storage:

```txt
aula-audios
```

Caminho sugerido para os audios:

```txt
aula-audios/{aluno_id}/{historico_aula_id}/{timestamp}.webm
```
