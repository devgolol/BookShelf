package com.project.bookshelf.controller;

import com.project.bookshelf.Entity.Member;
import com.project.bookshelf.dto.LoginRequest;
import com.project.bookshelf.dto.MemberDTO;
import com.project.bookshelf.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.view.RedirectView;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {
    
    private final MemberService memberService;
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            if (memberService.validatePassword(loginRequest.getEmail(), loginRequest.getPassword())) {
                Member member = memberService.getMemberByEmail(loginRequest.getEmail());
                
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("member", convertToDTO(member));
                response.put("message", "로그인 성공");
                
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "이메일 또는 비밀번호가 올바르지 않습니다.");
                
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "이메일 또는 비밀번호가 올바르지 않습니다.");
            
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }
    
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "로그아웃 성공");
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/google")
    public RedirectView googleLogin() {
        return new RedirectView("/oauth2/authorization/google");
    }
    
    @GetMapping("/success")
    public RedirectView loginSuccess(@AuthenticationPrincipal OAuth2User oauth2User) {
        try {
            String email = oauth2User.getAttribute("email");
            String name = oauth2User.getAttribute("name");
            
            // 구글 계정으로 회원이 존재하는지 확인
            Member member;
            try {
                member = memberService.getMemberByEmail(email);
            } catch (Exception e) {
                // 새 회원 자동 생성
                member = memberService.createGoogleMember(email, name);
            }
            
            // 프론트엔드로 리다이렉트 (사용자 정보를 쿼리 파라미터로 전달)
            return new RedirectView("http://localhost:5173/?login=success&userId=" + member.getId());
        } catch (Exception e) {
            return new RedirectView("http://localhost:5173/?login=error");
        }
    }
    
    @GetMapping("/failure")
    public RedirectView loginFailure() {
        return new RedirectView("http://localhost:5173/?login=error");
    }
    
    @GetMapping("/user")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal OAuth2User oauth2User) {
        if (oauth2User == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        try {
            String email = oauth2User.getAttribute("email");
            Member member = memberService.getMemberByEmail(email);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("member", convertToDTO(member));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }
    
    private MemberDTO convertToDTO(Member member) {
        MemberDTO dto = new MemberDTO();
        dto.setId(member.getId());
        dto.setEmail(member.getEmail());
        dto.setName(member.getName());
        dto.setMemberCode(member.getMemberCode());
        dto.setPhone(member.getPhone());
        dto.setAddress(member.getAddress());
        dto.setJoinDate(member.getJoinDate());
        dto.setStatus(member.getStatus());
        dto.setRole(member.getRole());
        dto.setCurrentLoanCount(member.getLoans() != null ? 
            (int) member.getLoans().stream()
                .filter(loan -> loan.getStatus() == com.project.bookshelf.Entity.LoanStatus.BORROWED)
                .count() : 0);
        return dto;
    }
}