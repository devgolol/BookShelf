package com.project.bookshelf.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.context.ApplicationContext;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, ApplicationContext context) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/members/register").permitAll()
                .requestMatchers("/api/books/**").permitAll()
                .requestMatchers("/api/categories/**").permitAll()
                .requestMatchers("/api/loans/**").permitAll()
                .requestMatchers("/api/members/**").permitAll()
                .requestMatchers("/oauth2/**").permitAll()
                .anyRequest().authenticated()
            )
            .oauth2Login(oauth2 -> oauth2
                .successHandler(oauth2SuccessHandler(context))
                .failureUrl("http://localhost:5173/?login=error")
            );
        
        return http.build();
    }
    
    @Bean
    public AuthenticationSuccessHandler oauth2SuccessHandler(ApplicationContext context) {
        return (request, response, authentication) -> {
            try {
                var oauth2User = (org.springframework.security.oauth2.core.user.OAuth2User) authentication.getPrincipal();
                String email = oauth2User.getAttribute("email");
                String name = oauth2User.getAttribute("name");
                
                // ApplicationContext를 통해 MemberService 가져오기 (순환 참조 방지)
                var memberService = context.getBean("memberService", com.project.bookshelf.service.MemberService.class);
                
                // 구글 계정으로 회원이 존재하는지 확인
                var member = memberService.findMemberByEmail(email);
                if (member == null) {
                    member = memberService.createGoogleMember(email, name);
                }
                
                response.sendRedirect("http://localhost:5173/?login=success&userId=" + member.getId());
            } catch (Exception e) {
                response.sendRedirect("http://localhost:5173/?login=error");
            }
        };
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000", "http://localhost:5173"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}