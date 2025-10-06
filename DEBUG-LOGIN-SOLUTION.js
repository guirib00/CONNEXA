// Solução temporária se o problema persistir
// Adicione este console.log no AuthContext.js para debug

// Dentro da função login no AuthContext.js, adicione estas linhas:

const login = async (email, password) => {
  try {
    dispatch({ type: AuthActions.SET_LOADING, payload: true });
    dispatch({ type: AuthActions.CLEAR_ERROR });

    // DEBUG: Verificar o que está sendo enviado
    console.log('🔍 LOGIN DEBUG:');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('Objeto que será enviado:', { email, password });

    const response = await authAPI.login({ email, password });
    const { token, usuario } = response.data;

    // resto do código...
  } catch (error) {
    console.error('❌ ERRO NO LOGIN:', error);
    // resto do error handling...
  }
};