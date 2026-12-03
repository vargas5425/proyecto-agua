FROM alpine:3.20

RUN apk add --no-cache \
    bash \
    nodejs \
    npm \
    docker-cli \
    docker-cli-compose \
    git \
    curl

WORKDIR /workspace
COPY pipeline.sh /usr/local/bin/pipeline.sh
RUN chmod +x /usr/local/bin/pipeline.sh

ENTRYPOINT ["/usr/local/bin/pipeline.sh"]