// Lưu ý: toàn bộ xử lý mô phỏng, lưu localStorage. Không gửi SMS/Email thật.

const $ = sel => document.querySelector(sel)
const $$ = sel => Array.from(document.querySelectorAll(sel))

// Forms + elements
const loginForm = $('#login-form')
const regForm = $('#register-form')
const goRegister = $('#go-register')
const backLogin = $('#back-login')
const loginMsg = $('#login-msg')
const regMsg = $('#reg-msg')

const verifyModal = $('#verify-modal')
const verifyDest = $('#verify-dest')
const verifyCodeInput = $('#verify-code')
const verifyBtn = $('#verify-btn')
const verifyCancel = $('#verify-cancel')
const verifyMsg = $('#verify-msg')

const appArea = $('#app-area')
const menuArea = $('#menu-area')
const userLabel = $('#user-label')
const logoutBtn = $('#logout-btn')

// Storage keys
const KEY_USERS = 'demo_users'
const KEY_CURRENT = 'demo_current_user'

// Pre-seed admin account (admin:Vp)
function loadUsers(){
  const raw = localStorage.getItem(KEY_USERS)
  let users = raw ? JSON.parse(raw) : {}
  if(!users.admin){
    users.admin = { password: 'Vp', contact: 'admin@local', verified: true }
    localStorage.setItem(KEY_USERS, JSON.stringify(users))
  }
  return users
}
let users = loadUsers()

// Utility: save users
function saveUsers(){
  localStorage.setItem(KEY_USERS, JSON.stringify(users))
}

// helpers UI show/hide
function showLogin(){ $('#login-form').classList.add('active'); $('#register-form').classList.remove('active'); loginMsg.textContent = ''; regMsg.textContent = '' }
function showRegister(){ $('#login-form').classList.remove('active'); $('#register-form').classList.add('active'); loginMsg.textContent=''; regMsg.textContent = '' }
function showVerify(dest){ verifyDest.textContent = dest; verifyMsg.textContent = ''; verifyCodeInput.value = ''; verifyModal.classList.remove('hidden') }
function hideVerify(){ verifyModal.classList.add('hidden') }

// registration flow
regForm.addEventListener('submit', (e)=>{
  e.preventDefault()
  const username = $('#reg-username').value.trim()
  const password = $('#reg-password').value
  const contact = $('#reg-contact').value.trim()

  if(!username || !password || !contact){ regMsg.textContent = 'Vui lòng điền đủ thông tin.'; return }

  users = loadUsers()
  if(users[username]){ regMsg.textContent = 'Tên đăng nhập đã tồn tại. Chọn tên khác.'; return }

  // tạo mã xác thực (mô phỏng)
  const code = String(Math.floor(100000 + Math.random()*900000))
  // lưu user tạm với verified = false và lưu mã tạm đối với username
  users[username] = { password, contact, verified: false, pendingCode: code }
  saveUsers()
  // show verify modal (simulate sending)
  showVerify(contact)
  // For demo convenience, show code in console and message (simulated send)
  console.log('Simulated verification code for', username, 'is', code)
  verifyMsg.textContent = `Mã đã gửi (mô phỏng). Mã kiểm tra hiển thị trong console.`
  regMsg.textContent = ''
})

// verify modal actions
verifyBtn.addEventListener('click', ()=>{
  const code = verifyCodeInput.value.trim()
  // find the pending user (the last one created)
  users = loadUsers()
  const pendingUser = Object.keys(users).reverse().find(u => users[u].pendingCode)
  if(!pendingUser){ verifyMsg.textContent = 'Không tìm thấy tài khoản đang chờ xác thực.'; return }
  if(!code){ verifyMsg.textContent = 'Nhập mã xác thực.'; return }
  if(code === users[pendingUser].pendingCode){
    // verify
    users[pendingUser].verified = true
    delete users[pendingUser].pendingCode
    saveUsers()
    verifyMsg.textContent = 'Xác thực thành công! Tài khoản đã được tạo.'
    // auto logout / return to login
    setTimeout(()=>{
      hideVerify()
      showLogin()
      // show feedback
      loginMsg.textContent = 'Tạo tài khoản thành công. Vui lòng đăng nhập lại.'
    }, 900)
  } else {
    verifyMsg.textContent = 'Mã không đúng. Vui lòng kiểm tra.'
  }
})

verifyCancel.addEventListener('click', ()=>{
  // hủy: xoá tài khoản tạm nếu chưa verified
  users = loadUsers()
  const pendingUser = Object.keys(users).reverse().find(u => users[u].pendingCode)
  if(pendingUser){
    delete users[pendingUser]
    saveUsers()
  }
  hideVerify()
  showLogin()
})

// login flow
loginForm.addEventListener('submit', (e)=>{
  e.preventDefault()
  const u = $('#login-username').value.trim()
  const p = $('#login-password').value
  users = loadUsers()
  if(!users[u]){ loginMsg.textContent = 'Tên đăng nhập không tồn tại.'; return }
  if(users[u].password !== p){ loginMsg.textContent = 'Mật khẩu sai.'; return }
  if(!users[u].verified){ loginMsg.textContent = 'Tài khoản chưa xác thực. Vui lòng tạo lại hoặc kiểm tra mã.'; return }
  // success
  localStorage.setItem(KEY_CURRENT, u)
  openAppForUser(u)
})

// navigation buttons
goRegister.addEventListener('click', ()=> { showRegister() })
backLogin.addEventListener('click', ()=> { showLogin() })

// open app area
function openAppForUser(username){
  userLabel.textContent = username
  $('#auth-forms').classList.add('hidden')
  appArea.classList.remove('hidden')
  // load menu content placeholder
  menuArea.innerHTML = `
    <h3>Menu (Bên trong menu là đây)</h3>
    <p>Xin chào <strong>${username}</strong> — đây là khu vực menu. Bạn có thể dán giao diện menu demo trước đó vào phần này.</p>
    <div style="margin-top:12px">
      <button id="btn-open-demo" class="btn primary">Mở Menu Demo</button>
    </div>
  `
  // optional: button that toggles a small demo panel
  const btnDemo = $('#btn-open-demo')
  btnDemo.addEventListener('click', ()=>{
    // simple demo content
    const demo = document.createElement('div')
    demo.className = 'card'
    demo.style.marginTop = '12px'
    demo.innerHTML = `<strong>Demo Menu</strong><p style="margin-top:8px;color:rgba(230,238,248,0.8)">Chèn giao diện menu thực tế vào đây.</p>`
    menuArea.appendChild(demo)
  })
}

// logout
logoutBtn.addEventListener('click', ()=>{
  localStorage.removeItem(KEY_CURRENT)
  appArea.classList.add('hidden')
  $('#auth-forms').classList.remove('hidden')
  showLogin()
  loginMsg.textContent = 'Bạn đã đăng xuất.'
})

// Auto-login if current exists and verified
(function autoLogin(){
  const cur = localStorage.getItem(KEY_CURRENT)
  if(cur){
    users = loadUsers()
    if(users[cur] && users[cur].verified){
      openAppForUser(cur)
    } else {
      localStorage.removeItem(KEY_CURRENT)
    }
  }
})()

// initial UI
showLogin()