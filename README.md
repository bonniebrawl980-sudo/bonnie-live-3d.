# Bonnie Live 3D — protótipo inicial

Este é o primeiro protótipo visual para abrir no Chrome Android. Ele **ainda não está conectado ao TikTok**.

## O que já existe
- Cena 3D feita com Three.js.
- Controles demonstrativos: parada, falando e agradecer.
- Teste de voz do navegador em português brasileiro.
- Estrutura para carregar um modelo 3D `.glb`.

## Como testar no celular
1. Extraia o ZIP.
2. Publique a pasta em um serviço de hospedagem estática HTTPS (por exemplo, GitHub Pages).
3. Abra o endereço HTTPS no Chrome do celular.
4. Toque em "Ouvir a Bonnie" para testar a voz.

> Não abra `index.html` diretamente pelo gerenciador de arquivos: módulos JavaScript e carregamento GLB precisam de um servidor HTTPS ou servidor local.

## Como adicionar o modelo 3D correto
Coloque um arquivo chamado `bonnie.glb` em `assets/`. O código já tenta carregar esse arquivo automaticamente. O personagem geométrico atual é somente um manequim demonstrativo, não é o modelo oficial da Bonnie.

O modelo ideal deve ter rig/animações e, para sincronização labial real, um blendshape/shape key de boca ou ossos faciais. Se o modelo tiver animações nomeadas, será necessário adaptar o controlador para os nomes existentes.

## Próximas etapas
1. Adicionar o modelo 3D correto e otimizar polígonos/texturas para o Moto G9 Play.
2. Implementar animações faciais e de corpo.
3. Criar backend seguro para receber eventos de LIVE.
4. Ligar comentários/presentes a respostas e animações.

## Importante sobre TikTok
A integração com eventos de LIVE não está incluída neste protótipo. Bibliotecas comunitárias podem deixar de funcionar quando o TikTok muda seus sistemas e não são uma API oficial. Não coloque senha ou cookies do TikTok no código do navegador ou no GitHub.
