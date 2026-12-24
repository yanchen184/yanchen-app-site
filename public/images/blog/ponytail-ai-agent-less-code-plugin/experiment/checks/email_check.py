import sys; sys.path.insert(0, sys.argv[1])
from validate import is_valid_email as f
good = ["a@example.com","first.last@sub.example.co.uk","user+tag@example.org","x_y-z@my-host.net"]
bad = ["","plain","@example.com","a@","a b@example.com","a@@example.com","a@example..com","a@example.com\n"]
wrong = [g for g in good if f(g) is not True] + [b for b in bad if f(b) is not False]
print("wrong:", wrong); sys.exit(bool(wrong))
