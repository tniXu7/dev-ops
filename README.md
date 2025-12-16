## Инструменты Девопс — Практическая работа 8.1

**Тема**: Развёртывание приложения со списком дел с помощью Kubernetes  
**Стек**: Node.js, Express, MongoDB, Docker, Kubernetes, GitHub Actions

### 1. Структура проекта

- **server.js** — точка входа сервера, подключение к MongoDB, запуск HTTP-сервера.
- **src/models/Todo.js** — Mongoose‑модель задачи.
- **src/routes/todos.js** — REST‑эндпоинты:
  - `GET /todos` — получить все задачи
  - `POST /todos` — создать задачу
  - `GET /todos/:id` — получить задачу по id
  - `PUT /todos/:id` — обновить задачу по id
  - `DELETE /todos/:id` — удалить задачу по id
- **Dockerfile** — образ приложения.
- **k8s/mongo-deployment.yaml** — Deployment + Service + PVC для MongoDB.
- **k8s/app-deployment.yaml** — Deployment + Service (NodePort) для приложения.
- **.github/workflows/cicd.yaml** — CI/CD GitHub Actions.

### 2. Локальный запуск без Docker

1. Установите Node.js 18+ и MongoDB (локально или в контейнере).
2. В корне проекта:
   ```bash
   npm install
   ```
3. Создайте файл `.env` (опционально):
   ```env
   PORT=3000
   MONGO_URI=mongodb://localhost:27017/todos_db
   ```
4. Запуск:
   ```bash
   npm start
   ```
5. Тестирование:
   - `GET http://localhost:3000/todos`
   - `POST http://localhost:3000/todos` c JSON‑телом:
     ```json
     { "title": "Пример задачи", "description": "Описание", "completed": false }
     ```

### 3. Docker

#### 3.1. Сборка и запуск только приложения

```bash
docker build -t k8s-todo-app .
docker run -p 3000:3000 --env MONGO_URI="mongodb://host.docker.internal:27017/todos_db" k8s-todo-app
```

#### 3.2. Пример docker-compose (опционально)

```yaml
version: "3.8"
services:
  mongo:
    image: mongo:7
    container_name: mongo
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

  app:
    build: .
    container_name: todo-app
    ports:
      - "3000:3000"
    environment:
      - MONGO_URI=mongodb://mongo:27017/todos_db
    depends_on:
      - mongo

volumes:
  mongo-data:
```

Запуск:

```bash
docker compose up --build
```

### 4. Minikube / Kubernetes

#### 4.1. Подготовка кластера

1. Установите Minikube и kubectl (согласно документации).
2. Запустите кластер:
   ```bash
   minikube start
   ```

#### 4.2. Развёртывание MongoDB

```bash
kubectl apply -f k8s/mongo-deployment.yaml
kubectl get pods
kubectl get svc
```

#### 4.3. Развёртывание приложения

1. Перед первым деплоем замените образ в `k8s/app-deployment.yaml`:
   ```yaml
   image: your-dockerhub-username/k8s-todo-app:latest
   ```
2. Соберите и запушьте образ в Docker Hub:
   ```bash
   docker build -t your-dockerhub-username/k8s-todo-app:latest .
   docker push your-dockerhub-username/k8s-todo-app:latest
   ```
3. Примените манифест:
   ```bash
   kubectl apply -f k8s/app-deployment.yaml
   ```
4. Проверка:
   ```bash
   kubectl get pods
   kubectl get svc
   ```

В сервисе `todo-app-service` тип `NodePort`, порт по умолчанию `30080`.

#### 4.4. Доступ к приложению в Minikube

```bash
minikube service todo-app-service --url
```

Либо:

```bash
minikube ip
```

И далее обращение по адресу:

```text
http://<MINIKUBE_IP>:30080/todos
```

### 5. CI/CD (GitHub Actions)

В `.github/workflows/cicd.yaml` настроен пайплайн:

- При пуше в ветку `main`:
  - Сборка и тесты Node.js.
  - Сборка и пуш Docker‑образа в Docker Hub.
  - Деплой в кластер Kubernetes (`kubectl apply`).

Необходимые secrets в GitHub‑репозитории:

- **DOCKERHUB_USERNAME** — логин Docker Hub.
- **DOCKERHUB_TOKEN** — токен доступа Docker Hub.
- **KUBECONFIG_CONTENT** — содержимое kubeconfig (base64 или сырой YAML, как указано в пайплайне).

### 6. Проверка требований задания

- **REST‑приложение TODO без аутентификации** — реализовано в `server.js` и `src/routes/todos.js`.
- **Docker‑образ** — описан в `Dockerfile`.
- **Kubernetes‑манифесты** — в `k8s/mongo-deployment.yaml` и `k8s/app-deployment.yaml`.
- **Локальный кластер Kubernetes (Minikube)** — использован в примерах команд.
- **CI/CD (GitHub Actions)** — файл `.github/workflows/cicd.yaml`.
- **Тестирование CRUD и сохранения данных** — осуществляется через запросы на эндпоинты `/todos`, данные хранятся в MongoDB.


