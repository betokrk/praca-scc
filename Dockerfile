FROM python:3.12-slim
WORKDIR /app
COPY . .
ENV PORT=8080
ENV DADOS=/app/dados
VOLUME /app/dados
EXPOSE 8080
CMD ["python", "server.py"]
