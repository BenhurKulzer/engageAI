FROM docker.n8n.io/n8nio/n8n:latest

USER node

ENV N8N_PORT=5678
ENV GENERIC_TIMEZONE=America/Sao_Paulo
ENV TZ=America/Sao_Paulo

# Copy sample workflow so it is readily available inside the container
COPY --chown=node:node docs/n8n/products-sync-workflow.json /home/node/workflows/products-sync-workflow.json

EXPOSE 5678
