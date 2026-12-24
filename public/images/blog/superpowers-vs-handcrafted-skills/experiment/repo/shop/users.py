def display_name(user):
    return user["username"].title()


def find_user(users, username):
    for user in users:
        if user["username"] == username:
            return user
    return None


def export_users(users):
    return [{"username": u["username"], "email": u["email"]} for u in users]
