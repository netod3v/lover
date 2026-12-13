# Ativar o álbum do Google Drive

As novas mídias ficam numa pasta privada do Google Drive do proprietário. As duas contas autorizadas entram no site com Google. O navegador envia os arquivos diretamente ao Drive. Os arquivos já incluídos no repositório continuam acessíveis publicamente.

## Google Cloud

1. Ative a Google Drive API e configure a tela de consentimento. Se o app estiver em teste, adicione as duas contas em **Test users**.
2. Crie um cliente OAuth do tipo **Web application**. Cadastre as URIs de redirecionamento `https://lover-sooty.vercel.app/api/album/callback` e `https://developers.google.com/oauthplayground`.
3. No [OAuth Playground](https://developers.google.com/oauthplayground/), abra as configurações, selecione **Use your own OAuth credentials** e informe o cliente e o segredo. Autorize apenas `https://www.googleapis.com/auth/drive.file` com a conta proprietária do álbum e troque o código por tokens. Guarde o refresh token como segredo. Em modo de teste, esse token do Drive normalmente expira após sete dias. Para uso contínuo, configure o app para produção e gere um novo token.
4. No Playground, usando o token que acabou de autorizar, envie um POST para `https://www.googleapis.com/drive/v3/files?fields=id` com o cabeçalho `Content-Type: application/json` e o corpo abaixo. Guarde o `id` que o Google retornar. Criar a pasta com o próprio cliente OAuth dá ao app acesso a ela com o escopo limitado `drive.file`.

```json
{"name":"Nosso Cantinho","mimeType":"application/vnd.google-apps.folder"}
```

## Vercel

Cadastre as variáveis no projeto, no ambiente **Production**, e faça um novo deploy.

| Variável | Valor |
| --- | --- |
| `CANTINHO_SITE_ORIGIN` | `https://lover-sooty.vercel.app` |
| `CANTINHO_GOOGLE_CLIENT_ID` | ID do cliente OAuth |
| `CANTINHO_GOOGLE_CLIENT_SECRET` | Segredo do cliente OAuth |
| `CANTINHO_DRIVE_REFRESH_TOKEN` | Refresh token do proprietário |
| `CANTINHO_DRIVE_FOLDER_ID` | ID da pasta criada acima |
| `CANTINHO_ALBUM_EMAILS` | Os dois e-mails Google separados por vírgula |
| `CANTINHO_SESSION_SECRET` | Segredo aleatório, gerado por exemplo com `python -c "import secrets; print(secrets.token_urlsafe(48))"` |

Na página de memórias, entre com a primeira conta e envie uma foto e um vídeo com mais de 4,5 MB. Abra o site em outro navegador ou celular com a segunda conta e confira se ambos aparecem. Teste também avançar o vídeo pelos controles. Uma sessão sem login deve receber 401 ao pedir os arquivos novos pela API.
