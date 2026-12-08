#!/usr/bin/env bash
# Примеры curl-запросов для тестирования Node.js API (ПР №19)
# Перед запуском поднимите сервер: npm start (или npm run start:basic)

BASE_URL="http://localhost:3000"

# 1. Главная страница базового сервера (server.js)
curl -i "$BASE_URL/"

# 2. Получить список всех пользователей
curl -i "$BASE_URL/api/users"

# 3. Получить пользователя по ID
curl -i "$BASE_URL/api/users/1"

# 4. Получить несуществующего пользователя (ожидается 404)
curl -i "$BASE_URL/api/users/999"

# 5. Создать нового пользователя
curl -i -X POST "$BASE_URL/api/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Алексей Смирнов","email":"alex@example.com"}'

# 6. Ошибка валидации при создании (ожидается 400)
curl -i -X POST "$BASE_URL/api/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Без почты"}'

# 7. Обновить пользователя по ID
curl -i -X PUT "$BASE_URL/api/users/1" \
  -H "Content-Type: application/json" \
  -d '{"name":"Иван Обновленный","email":"ivan.new@example.com"}'

# 8. Удалить пользователя по ID
curl -i -X DELETE "$BASE_URL/api/users/2"

# 9. Проверить статус сервера
curl -i "$BASE_URL/api/status"

# 10. Проверка CORS preflight (OPTIONS)
curl -i -X OPTIONS "$BASE_URL/api/users"

# 11. Несуществующий маршрут (ожидается 404)
curl -i "$BASE_URL/api/unknown"
