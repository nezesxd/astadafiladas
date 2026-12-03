# AS TADAFILADAS — Loja virtual

## Arquivos
- `index.html`: loja, catálogo, carrinho e checkout via WhatsApp.
- `admin.html`: painel de produtos, pedidos, relatórios e alertas.
- `firebase.js`: configuração Firebase e WhatsApp.
- `app.js` / `admin.js`: funcionalidades.
- `styles.css`: identidade visual responsiva.
- `assets/logo-as-tadafiladas.png`: logo oficial aplicada no cabeçalho, destaque principal e rodapé da loja e no painel administrativo.
- `firestore.rules`: regras iniciais de segurança.

## Configuração Firebase
1. Crie um projeto em https://console.firebase.google.com/.
2. Adicione um app Web e copie a configuração para `firebase.js`.
3. Ative **Firestore Database**.
4. Em `firebase.js`, substitua todos os valores `SUA_...` / `SEU_...` pelos dados reais do Firebase.
5. O WhatsApp já está configurado para `5571992008368`.
6. Crie uma conta no [ImgBB](https://imgbb.com/), obtenha sua chave em [ImgBB API](https://api.imgbb.com/) e substitua `SUA_CHAVE_IMGBB_AQUI` por ela em `firebase.js`.
7. Publique as regras de `firestore.rules` no Firestore somente se aceitar o risco descrito abaixo.

## Acesso ao painel (somente PIN)
Abra `admin.html` e digite a senha de 4 números. Para alterar a senha, edite esta linha em `firebase.js`:

```js
export const ADMIN_PIN = "1234";
```

Troque `1234` pelos quatro números desejados. O acesso fica liberado durante a sessão da aba do navegador; ao clicar em **Sair**, a sessão é encerrada.

**AVISO IMPORTANTE DE SEGURANÇA:** essa senha é verificada no próprio navegador e pode ser descoberta por quem inspecionar os arquivos do site. Ela esconde a interface, mas não protege o banco de dados. Para que o painel consiga gravar e consultar os dados sem Firebase Authentication, as regras incluídas permitem acesso público ao Firestore. Isso significa que terceiros podem visualizar pedidos e dados dos clientes, alterar/excluir produtos e pedidos. Não recomendo publicar assim com dados reais de clientes. Para produção segura, será necessário manter autenticação ou criar um backend que valide o acesso no servidor.

## Estoque e fotos
- Cadastre as cores separadas por vírgula.
- Informe estoque total e estoque por tamanho no formato `P:5, M:10, G:10, GG:5, EXG:2`.
- As fotos selecionadas no painel são enviadas ao ImgBB; o Firestore armazena somente a URL retornada.
- A chave do ImgBB no JavaScript do navegador pode ser vista por qualquer pessoa que inspecione o site. Para produção com maior segurança, mova o upload para uma função de servidor (por exemplo, Cloud Functions) e mantenha a chave fora do frontend.
- A substituição de uma foto salva a nova URL no produto; a imagem antiga permanece na conta ImgBB e pode ser removida manualmente pelo painel do ImgBB.

## Execução
Como os arquivos usam módulos JavaScript, execute por um servidor local (por exemplo, Live Server no VS Code) ou publique em Firebase Hosting / Vercel. Não abra diretamente por `file://`.

## Observações funcionais
- Pedidos são gravados no Firestore e o WhatsApp é aberto com a mensagem pronta.
- Os relatórios excluem pedidos com status `cancelado`.
- Alertas de pedido recebido e estoque baixo aparecem no painel enquanto ele estiver aberto.
- O pedido não reduz estoque automaticamente nesta versão; confirme o pagamento/pedido e atualize o estoque no painel para evitar baixa indevida ou duplicidade.
