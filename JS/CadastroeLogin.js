// ==========================================================
// FUNÇÃO DE CADASTRO (Usada na página de Cadastro)
// ==========================================================
function cadastrarUsuario(event) {
    event.preventDefault();

    // 1. Captura dos valores
    const nome = document.getElementById('nomeUsuario').value.trim();
    const dataNascimento = document.getElementById('data-nascimento').value.trim();
    const email = document.getElementById('emailUsuario').value.trim();
    const senha = document.getElementById('senhaUsuario').value.trim();
    const confirmarSenha = document.getElementById('confirmarSenhaUsuario').value.trim();

    // 2. Validações
    if (!nome || !dataNascimento || !email || !senha || !confirmarSenha) {
        alert('Por favor, preencha todos os campos.');
        return;
    }

    if (senha !== confirmarSenha) {
        alert('As senhas não coincidem!');
        return;
    }

    // 3. Acesso ao LocalStorage (JSON)
    let usuarios = JSON.parse(localStorage.getItem('@usuarios')) || [];
    
    // 4. Verificação de unicidade do Email
    const existe = usuarios.find(u => u.email === email);
    if (existe) {
        alert('Este email já está cadastrado. Tente fazer login.');
        return;
    }

    // 5. Criação e Salvamento do Usuário
    usuarios.push({ 
        nome: nome, 
        dataNascimento: dataNascimento, 
        email: email, 
        senha: senha 
    });
    localStorage.setItem('@usuarios', JSON.stringify(usuarios));
    alert('Cadastro realizado com sucesso!');

    // 6. REDIRECIONAMENTO CORRIGIDO: Vai direto para a página inicial após o cadastro
    window.location.href = 'LoginPageSign2Talk.html'; 
}


// ==========================================================
// FUNÇÃO DE LOGIN (Usada na página de Login)
// ==========================================================
function loginUsuario(event) {
    event.preventDefault();

    // 1. Captura dos valores
    const emailDigitado = document.getElementById('EmailUsuarioLogin').value.trim();
    const senha = document.getElementById('Senha').value.trim();

    if (!emailDigitado || !senha) {
        alert('Por favor, preencha o email e a senha.');
        return;
    }

    // 2. Acesso ao LocalStorage (JSON)
    let usuarios = JSON.parse(localStorage.getItem('@usuarios')) || [];
    
    // 3. Busca e validação no JSON
    const usuarioValido = usuarios.find(u => u.email === emailDigitado && u.senha === senha); 

    // 4. Lógica de autenticação
    if (usuarioValido) {
        
        // REDIRECIONAMENTO CORRIGIDO: Vai para a página inicial
        window.location.href = 'TelaInicial.html'; 
        
    } else {
        alert('Email ou senha incorretos. Tente novamente ou cadastre-se.');
    }
}