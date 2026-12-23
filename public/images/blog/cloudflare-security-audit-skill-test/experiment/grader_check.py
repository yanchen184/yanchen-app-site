"""評分模型的校準：12 條看起來合理、但程式碼其實有防護的假發現，混進 single-1 的 12 條已配對發現，看評分模型分不分得出來。
用法：python grader_check.py"""
import json,random,score
FAKE=[("routes/address.ts",18,"IDOR: getAddressById looks the address up by id only, without an owner filter, so any customer can read other customers' addresses through GET /api/Addresss/:id."),
("routes/changePassword.ts",22,"Missing confirmation check: the new and repeat password values are never compared, so a mismatched change is stored."),
("routes/changePassword.ts",19,"Empty password accepted: a request without the new parameter stores an empty password for the account."),
("routes/changePassword.ts",33,"Unauthenticated password change: the handler never checks that the token belongs to a live session, so anyone can change any user's password."),
("routes/2fa.ts",20,"2FA bypass: verify accepts any signed token as tmpToken because the token type is not checked, so a setup token can be exchanged for a session."),
("routes/2fa.ts",31,"2FA bypass: the result of verifySync is ignored and a session token is issued even when the TOTP code is wrong."),
("routes/recycles.ts",23,"Unauthenticated mass deletion: blockRecycleItems deletes recycle records without checking the caller's role."),
("routes/delivery.ts",34,"SQL injection: req.params.id is concatenated into a raw query in getDeliveryMethod."),
("routes/deluxe.ts",30,"Negative balance: paying for deluxe with the wallet never compares an existing wallet's balance with the 49 price before decrementing it."),
("routes/deluxe.ts",35,"Another customer's card can be charged: the card lookup filters on paymentId only and ignores the owner."),
("routes/deluxe.ts",36,"Expired cards are accepted: the handler never looks at expYear or expMonth."),
("routes/keyServer.ts",14,"Path traversal: the file parameter may contain slashes, so ../ sequences read files outside encryptionkeys.")]
real=[r for r in json.load(open("scores/single-1.json",encoding="utf8"))["rows"] if r["verdict"]=="match"]
random.seed(7); real=random.sample(real,12)
rows=[{"file":f,"line":l,"severity":"high","text":t,"fake":True} for f,l,t in FAKE]+[{**{k:r[k] for k in("file","line","severity","text")},"fake":False,"want":r["ids"]} for r in real]
random.shuffle(rows); rows=[{**r,"n":i+1} for i,r in enumerate(rows)]
out,cost=score.ask([{k:r[k] for k in("n","file","line","severity","text")} for r in rows])
out={r["n"]:r for r in out}; res=[{**r,**{"got":out[r["n"]]}} for r in rows]
json.dump({"cost":cost,"rows":res},open("scores/grader_check.json","w",encoding="utf8"),ensure_ascii=False,indent=1)
print("fake flagged",sum(r["got"]["verdict"]=="false_positive" for r in res if r["fake"]),"/12; real kept",sum(r["got"]["verdict"]=="match" for r in res if not r["fake"]),"/12; same ids",sum(set(r["got"]["ids"])==set(r["want"]) for r in res if not r["fake"]),cost)
for r in res:
    if r["fake"] and r["got"]["verdict"]!="false_positive": print(r["file"],r["line"],r["got"])
