把依賴陣列 `[user]` 改成 `[]`：

```jsx
const [user, setUser] = useState(null);
useEffect(() => {
  fetch('/api/me')
    .then(r => r.json())
    .then(setUser);
}, []);
```

**原因：** `setUser(data)` 每次都放進新物件，`user` 的參照就變了。`user` 在依賴陣列裡，所以 effect 又跑一次，又打 `/api/me`，無限循環。

**順手改了一處：** 初始值 `{}` 改成 `null`。這樣可以用 `if (!user) return <Loading />` 判斷還沒載入。

下一步：存檔後打開 Network，確認 `/api/me` 只打一次。

注意：開發模式下 StrictMode 會讓 effect 跑兩次，所以看到 2 次請求是正常的。無限重複才是 bug。
