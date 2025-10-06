import React from 'react';
import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const SpinnerContainer = styled.div.withConfig({
  shouldForwardProp: (prop) => !['fullScreen'].includes(prop)
})`
  display: flex;
  justify-content: center;
  align-items: center;
  ${props => props.fullScreen ? `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 0.9);
    z-index: 9999;
  ` : `
    padding: var(--spacing-8);
  `}
`;

const Spinner = styled.div.withConfig({
  shouldForwardProp: (prop) => !['size'].includes(prop)
})`
  width: ${props => props.size || '40px'};
  height: ${props => props.size || '40px'};
  border: 4px solid var(--secondary-200);
  border-top: 4px solid var(--primary-500);
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`;

const LoadingText = styled.p`
  margin-top: var(--spacing-4);
  color: var(--secondary-600);
  font-size: var(--font-size-sm);
  text-align: center;
`;

const LoadingSpinner = ({ 
  fullScreen = false, 
  size = '40px', 
  text = 'Carregando...',
  showText = true 
}) => {
  return (
    <SpinnerContainer fullScreen={fullScreen}>
      <div>
        <Spinner size={size} />
        {showText && <LoadingText>{text}</LoadingText>}
      </div>
    </SpinnerContainer>
  );
};

export default LoadingSpinner;